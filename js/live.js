// Live "here now" counter.
// Inside claude.ai it uses the `room` capability. On your own host this stays at 1
// until you plug in a backend (see README: Supabase Realtime presence works well).
(function (PP) {
  var $ = PP.$;
  function setLive(n) { $("live").textContent = Math.max(1, n); }

  (async function () {
    try {
      if (!window.claude || !window.claude.use) return;
      var room = await window.claude.use("room");
      if (!room) return;
      room.onPeers(function (peers) {
        var n = Array.isArray(peers) ? peers.length
              : (peers && typeof peers === "object" ? Object.keys(peers).length : 0);
        setLive(n);
      });
      room.presence({ here: true });
    } catch (e) {}
  })();
})(window.PP);
