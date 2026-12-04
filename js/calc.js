// Payout maths + UI updates. Rate = USD per 1,000 (1K) verified impressions.
(function (PP) {
  var $ = PP.$, RATE_MIN = 0.8, RATE_AVG = 1.2, RATE_MAX = 1.9;
  var shown = 0, raf;

  $("rate").value = PP.load("pp_rate2", "1.2");
  $("fx").value = PP.load("pp_fx", "90");
  $("imp").value = PP.load("pp_imp", "");
  $("day").value = PP.load("pp_day", "14");

  function tween(to) {
    cancelAnimationFrame(raf);
    var from = shown, t0 = performance.now();
    (function step(t) {
      var p = Math.min(1, (t - t0) / 400);
      shown = from + (to - from) * (1 - Math.pow(1 - p, 3));
      $("out").textContent = PP.money(shown);
      if (p < 1) raf = requestAnimationFrame(step);
    })(t0);
  }

  function calc() {
    var v = PP.inputs(), imp = v.imp, day = v.day, rate = v.rate;
    var now = imp / 1e3 * rate;
    var perDay = imp / day / 1e3 * rate;
    var full = perDay * 14;
    var month = full * (365 / 12) / 14;

    $("rv").textContent = rate;
    $("kv").textContent = imp ? " Your input = " + (imp / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "K." : "";
    $("lbl").textContent = day >= 14 ? "Estimated payout this period" : "Estimated payout so far";
    tween(now);
    $("rng").textContent = imp
      ? "Range " + PP.money(imp / 1e3 * RATE_MIN) + " (min) to " + PP.money(imp / 1e3 * RATE_MAX) + " (max) · avg " + PP.money(imp / 1e3 * RATE_AVG)
      : "Enter your impressions to begin";
    $("pp").textContent = "day " + day + " of 14";
    $("pbar").style.width = (day / 14 * 100) + "%";
    $("s1").textContent = imp ? PP.money(perDay) : "—";
    $("s2").textContent = imp ? PP.money(full) : "—";
    $("s3").textContent = imp ? PP.money(month) : "—";
    [].forEach.call($("pre").children, function (b) {
      b.classList.toggle("on", +b.getAttribute("data-r") === rate);
    });
    PP.save("pp_rate2", rate); PP.save("pp_fx", $("fx").value);
    PP.save("pp_imp", $("imp").value); PP.save("pp_day", $("day").value);
  }

  ["imp", "day", "rate", "fx"].forEach(function (id) { $(id).addEventListener("input", calc); });

  $("cur").addEventListener("click", function (e) {
    var c = e.target.getAttribute && e.target.getAttribute("data-c");
    if (!c) return;
    PP.cur = c;
    [].forEach.call($("cur").children, function (b) { b.classList.toggle("on", b === e.target); });
    $("fxbox").hidden = c !== "INR";
    shown = 0; calc();
  });

  $("pre").addEventListener("click", function (e) {
    var r = e.target.getAttribute && e.target.getAttribute("data-r");
    if (r) { $("rate").value = r; calc(); }
  });

  // Calibrate: derive the rate from a past payout and its impressions.
  $("cb").addEventListener("click", function () {
    var p = +$("cp").value, i = +$("ci").value;
    if (p > 0 && i > 0) {
      $("rate").value = Math.min(RATE_MAX, Math.max(RATE_MIN, Math.round(p / (i / 1e3) * 20) / 20));
      calc();
    }
  });

  calc();
})(window.PP);
