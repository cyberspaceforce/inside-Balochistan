/**
 * Tiny app state + event bus. Modules never call each other directly for state changes;
 * they set state here and listen for events. This keeps map, panel, search and filters
 * decoupled so any one of them can be replaced.
 *
 * Events:
 *   filters:changed   -> { activeMinerals:Set }
 *   select            -> { type:"site"|"district", id }
 *   deselect          -> undefined
 *   view:changed      -> viewId
 *   basemap:changed   -> providerId
 *   layer:toggled     -> { id, visible }
 *   boundaries:status -> { state:"loading"|"ready"|"failed", message }
 */
window.IB = window.IB || {};

IB.store = (function () {
  const listeners = {};

  const state = {
    view: "explore",
    basemap: "satellite",
    activeMinerals: new Set(IB.data.minerals.map(m => m.id)),
    selection: null
  };

  function on(event, fn) {
    (listeners[event] = listeners[event] || []).push(fn);
  }

  function emit(event, payload) {
    (listeners[event] || []).forEach(fn => {
      try { fn(payload); } catch (err) { console.error(`[IB] listener for "${event}" failed`, err); }
    });
  }

  function select(type, id) {
    state.selection = { type, id };
    emit("select", state.selection);
  }

  function deselect() {
    state.selection = null;
    emit("deselect");
  }

  function setMinerals(ids) {
    state.activeMinerals = new Set(ids);
    emit("filters:changed", { activeMinerals: state.activeMinerals });
  }

  function toggleMineral(id) {
    const next = new Set(state.activeMinerals);
    next.has(id) ? next.delete(id) : next.add(id);
    setMinerals(next);
  }

  /** A site is visible if any of its minerals is active. */
  function isSiteVisible(site) {
    return site.minerals.some(m => state.activeMinerals.has(m));
  }

  return { state, on, emit, select, deselect, setMinerals, toggleMineral, isSiteVisible };
})();
