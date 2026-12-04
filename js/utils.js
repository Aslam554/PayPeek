// Shared helpers. Everything hangs off window.PP so the other scripts stay small.
window.PP = window.PP || {};
(function (PP) {
  var ls = null;
  try { ls = window.localStorage; } catch (e) {}

  PP.$ = function (id) { return document.getElementById(id); };
  PP.cur = "USD"; // "USD" | "INR"

  PP.load = function (key, fallback) {
    try { var v = ls && ls.getItem(key); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  };
  PP.save = function (key, value) {
    try { ls && ls.setItem(key, value); } catch (e) {}
  };

  // Format a USD amount in the currently selected currency.
  PP.money = function (usd) {
    var inr = PP.cur === "INR";
    var fx = inr ? (+PP.$("fx").value || 90) : 1;
    var v = usd * fx;
    return (inr ? "₹" : "$") + v.toLocaleString(inr ? "en-IN" : "en-US", {
      maximumFractionDigits: v < 100 ? 2 : 0,
      minimumFractionDigits: v < 100 ? 2 : 0
    });
  };

  // Read the current form values in one place.
  PP.inputs = function () {
    var $ = PP.$;
    return {
      imp: Math.max(0, +$("imp").value || 0),
      day: Math.min(14, Math.max(1, Math.round(+$("day").value) || 14)),
      rate: +$("rate").value
    };
  };
})(window.PP);
