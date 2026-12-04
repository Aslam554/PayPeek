// Builds the shareable PNG and shares / saves it.
(function (PP) {
  var $ = PP.$;
  var SERIF = '"Instrument Serif",Georgia,serif';
  var MONO = '"JetBrains Mono",ui-monospace,Menlo,monospace';

  function cssVar(name, fallback) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  }

  async function makeImage() {
    try {
      await document.fonts.load('100px "Instrument Serif"');
      await document.fonts.load('20px "JetBrains Mono"');
    } catch (e) {}
    var bg = cssVar("--bg", "#f4f1ea"), ink = cssVar("--ink", "#161512"),
        mut = cssVar("--mut", "#77726a"), acc = cssVar("--acc", "#1f7a4d");
    var v = PP.inputs(), imp = v.imp, day = v.day, rate = v.rate;
    var now = imp / 1e3 * rate, perDay = imp / day / 1e3 * rate, full = perDay * 14;

    var W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W; c.height = H;
    var x = c.getContext("2d");
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.strokeStyle = ink; x.lineWidth = 2; x.strokeRect(60, 60, W - 120, H - 120);

    x.textAlign = "left";
    x.fillStyle = ink; x.font = "400 64px " + SERIF; x.fillText("PayPeek", 100, 160);
    x.beginPath(); x.moveTo(100, 200); x.lineTo(W - 100, 200); x.stroke();
    x.fillStyle = mut; x.font = "500 26px " + MONO; x.fillText("MY ESTIMATED X PAYOUT", 100, 300);
    x.fillStyle = acc; x.font = "400 230px " + SERIF; x.fillText(PP.money(now), 92, 540);
    x.fillStyle = ink; x.font = "400 32px " + MONO;
    x.fillText((imp / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "K verified impressions · day " + day + "/14", 100, 640);

    x.beginPath(); x.moveTo(100, 740); x.lineTo(W - 100, 740);
    x.moveTo(100, 930); x.lineTo(W - 100, 930); x.stroke();
    [["RATE / 1K", "$" + rate], ["FULL PERIOD", PP.money(full)], ["PER DAY", PP.money(perDay)]].forEach(function (it, i) {
      var bx = 100 + i * 300;
      x.fillStyle = mut; x.font = "500 22px " + MONO; x.fillText(it[0], bx, 800);
      x.fillStyle = ink; x.font = "400 66px " + SERIF; x.fillText(it[1], bx, 885);
    });

    x.fillStyle = mut; x.font = "400 26px " + MONO; x.fillText("Rough estimate, not a guarantee.", 100, 1010);
    x.fillStyle = ink; x.font = "400 54px " + SERIF; x.fillText("Estimate yours free on PayPeek", 100, 1160);
    x.fillStyle = mut; x.font = "500 28px " + MONO; x.fillText("built by Dark Coder · @dark_coderz", 100, 1220);
    return new Promise(function (r) { c.toBlob(r, "image/png"); });
  }

  function say(t) { $("msg").textContent = t; }

  $("shareBtn").addEventListener("click", async function () {
    if (!(+$("imp").value > 0)) { say("Enter your impressions first."); return; }
    say("Making your image…");
    try {
      var blob = await makeImage();
      var file = new File([blob], "my-x-payout-estimate.png", { type: "image/png" });
      var v = PP.inputs();
      var txt = "My estimated X payout: " + PP.money(v.imp / 1e3 * v.rate) + " (via PayPeek, by @dark_coderz)";

      // 1) Native share sheet (mobile)
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], text: txt }); say("Shared!"); return; }
        catch (e) { if (e && e.name === "AbortError") { say(""); return; } }
      }
      // 2) Plain download (works on your own host)
      if (!(window.claude && window.claude.use)) {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = file.name;
        document.body.appendChild(a); a.click(); a.remove();
        say("Saved. Attach it to your post on X."); return;
      }
      // 3) Inside claude.ai: use its downloads capability
      var dl = await window.claude.use("downloads");
      if (dl) { await dl.save({ filename: file.name, data: blob }); say("Saved. Attach it to your post on X."); return; }
      say("Sharing isn’t available here. Take a screenshot instead.");
    } catch (e) {
      say(e && e.code === "declined" ? "" : "Couldn’t save the image. Try a screenshot instead.");
    }
  });
})(window.PP);
