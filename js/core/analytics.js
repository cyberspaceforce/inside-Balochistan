/**
 * Visit tracking + public counter.
 * Records one visit per browser session via /api/track (a Vercel function that adds
 * country/region/city from Vercel's geo headers and writes to Supabase), then shows
 * the total in the top bar. Fails silently: no counter when the API isn't available
 * (e.g. opened as a local file or served without Vercel).
 */
window.IB = window.IB || {};

IB.analytics = (function () {
  const ENDPOINT = "/api/track";

  function storedId(storage, key) {
    try {
      let v = storage.getItem(key);
      if (!v) {
        v = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
          : Date.now().toString(36) + Math.random().toString(36).slice(2);
        storage.setItem(key, v);
      }
      return v;
    } catch (e) { return null; }
  }

  function alreadyCounted() {
    try {
      if (sessionStorage.getItem("ib_counted")) return true;
      sessionStorage.setItem("ib_counted", "1");
    } catch (e) { /* storage blocked: count every load */ }
    return false;
  }

  function show(stats) {
    const el = document.getElementById("visit-count");
    if (!el || !stats || typeof stats.visits !== "number") return;
    el.querySelector(".visits__n").textContent = stats.visits.toLocaleString("en");
    el.title = `${stats.visits.toLocaleString("en")} visits · ${Number(stats.visitors || 0).toLocaleString("en")} unique visitors`;
    el.hidden = false;
  }

  function init() {
    if (location.protocol === "file:") return;

    let opts = { method: "GET" };
    if (!alreadyCounted()) {
      let tz = null;
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
      opts = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          visitorId: storedId(localStorage, "ib_vid"),
          sessionId: storedId(sessionStorage, "ib_sid"),
          path: location.pathname + location.hash,
          referrer: document.referrer || null,
          language: navigator.language,
          timezone: tz,
          screen: `${screen.width}x${screen.height}`,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
        }),
      };
    }

    fetch(ENDPOINT, opts)
      .then(r => (r.ok ? r.json() : null))
      .then(show)
      .catch(() => {});
  }

  return { init };
})();
