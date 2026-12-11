/** Hash router: #explore, #atlas, #districts, #dashboard, #research, #about. */
window.IB = window.IB || {};

IB.router = (function () {
  const VIEWS = ["explore", "atlas", "districts", "dashboard", "research", "about"];

  function apply() {
    const view = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "explore";
    document.querySelectorAll("[data-view]").forEach(el => { el.hidden = el.dataset.view !== view; });
    document.querySelectorAll(".tabs__item").forEach(a => a.classList.toggle("is-active", a.dataset.viewLink === view));
    IB.store.state.view = view;
    IB.store.emit("view:changed", view);
  }

  function go(view) {
    if (location.hash.slice(1) === view) return;
    history.pushState(null, "", "#" + view);
    apply();   // synchronous, so callers can act on the visible view immediately
  }

  function init() {
    window.addEventListener("hashchange", apply);
    apply();
  }

  return { init, go };
})();
