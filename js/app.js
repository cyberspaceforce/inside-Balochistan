/** Application entry point: wires modules together in dependency order. */
window.IB = window.IB || {};

IB.app = (function () {
  const { util, data } = IB;

  function renderIntroStats() {
    document.getElementById("intro-stats").innerHTML = data.facts.headline.map(f => `
      <div class="stat" title="Source: ${util.esc(f.source)} (${util.esc(data.confidenceById[f.confidence].label.toLowerCase())})">
        <div class="stat__value">${util.esc(f.value)}</div>
        <div class="stat__label">${util.esc(f.label)}</div>
      </div>`).join("");
  }

  // While the intro is up the map is only a backdrop: controls, markers and the HUD
  // are hidden (CSS keys off .intro-open) and fade in when the intro is dismissed.
  function dismissIntro() {
    document.getElementById("intro").classList.add("is-hidden");
    document.getElementById("view-explore").classList.remove("intro-open");
  }

  function init() {
    if (!window.maplibregl) {
      document.getElementById("map").innerHTML = '<div class="empty" style="margin:120px auto;max-width:480px">The map library couldn\'t be loaded. Check your internet connection and reload.</div>';
    } else {
      IB.geoint.init();
      IB.mapView.init();
      IB.controls.init();
    }

    IB.panel.init();
    IB.search.init();
    IB.districtsView.init();
    IB.dashboard.init();
    IB.research.init();
    IB.atlas.init();
    IB.about.init();
    renderIntroStats();
    document.getElementById("view-explore").classList.add("intro-open");

    document.querySelector('[data-action="start"]').addEventListener("click", dismissIntro);
    document.querySelectorAll("#intro [data-view-link]").forEach(a => a.addEventListener("click", dismissIntro));
    IB.store.on("select", dismissIntro);

    IB.router.init();
    IB.analytics.init();
    IB.ghStars.init();
  }

  return { init, dismissIntro };
})();

document.addEventListener("DOMContentLoaded", IB.app.init);
