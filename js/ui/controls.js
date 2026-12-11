/** Left rail: imagery & time, terrain, raster overlays, data layers, mineral filters, legend. */
window.IB = window.IB || {};

IB.controls = (function () {
  const { util, store, data } = IB;

  /* Imagery selector with per-source time control (year / date / Wayback release). */
  function imagery() {
    const wrap = document.getElementById("imagery-control");
    const groups = [...new Set(IB.imagery.map(p => p.group))];
    wrap.innerHTML = `
      <select class="input input--block" id="imagery-select" aria-label="Imagery source">
        ${groups.map(g => `<optgroup label="${util.esc(g)}">${IB.imagery.filter(p => p.group === g).map(p =>
          `<option value="${p.id}"${p.id === IB.mapView.state.imagery ? " selected" : ""}>${util.esc(p.label)}</option>`).join("")}</optgroup>`).join("")}
      </select>
      <div id="imagery-time" class="imagery-time"></div>
      <p class="imagery-note" id="imagery-note"></p>`;

    const sel = wrap.querySelector("#imagery-select");
    const timeEl = wrap.querySelector("#imagery-time");
    const note = wrap.querySelector("#imagery-note");

    async function renderTime(id) {
      const p = IB.imageryById[id];
      note.textContent = [p.note, p.attribution].filter(Boolean).join(" · ");
      if (!p.time) { timeEl.innerHTML = ""; IB.mapView.setImagery(id); return; }

      if (p.time.kind === "year") {
        const cur = IB.mapView.state.imageryOpts.year || p.time.default;
        timeEl.innerHTML = `<div class="year-strip">${p.time.options.slice().reverse().map(y =>
          `<button data-year="${y}" aria-pressed="${y === cur}">${y}</button>`).join("")}</div>`;
        IB.mapView.setImagery(id, { year: cur });
      } else if (p.time.kind === "date") {
        const cur = IB.mapView.state.imageryOpts.date || p.time.default;
        const max = new Date().toISOString().slice(0, 10);
        timeEl.innerHTML = `
          <div class="date-row">
            <button class="step" data-step="-1" title="Previous day">◀</button>
            <input type="date" class="input" id="imagery-date" value="${cur}" min="${p.time.min}" max="${max}">
            <button class="step" data-step="1" title="Next day">▶</button>
          </div>
          <p class="imagery-note" id="date-note">Checking latest available day…</p>`;
        IB.mapView.setImagery(id, { date: cur });
        const userPicked = !!IB.mapView.state.imageryOpts.dateUser;
        IB.latestGibsDate(id).then(latest => {
          const inp = timeEl.querySelector("#imagery-date"), note = timeEl.querySelector("#date-note");
          if (!inp || sel.value !== id) return;
          if (!latest) { note.textContent = "Couldn't confirm the latest day; dark tiles mean no data for that date."; return; }
          inp.max = latest;
          note.textContent = `Latest processed day: ${latest} (NASA GIBS runs days behind real time).`;
          if (!userPicked && inp.value !== latest) { inp.value = latest; IB.mapView.setImagery(id, { date: latest }); }
        });
      } else if (p.time.kind === "release") {
        timeEl.innerHTML = `<p class="imagery-note">Loading Wayback releases…</p>`;
        try {
          const releases = await IB.loadWaybackReleases();
          const cur = IB.mapView.state.imageryOpts.release || releases[0].id;
          timeEl.innerHTML = `
            <select class="input input--block" id="wayback-select" aria-label="Wayback release">
              ${releases.map(r => `<option value="${r.id}" data-date="${r.date}"${r.id === cur ? " selected" : ""}>${r.date}</option>`).join("")}
            </select>
            <p class="imagery-note">${releases.length} releases (${releases[releases.length - 1].date} to ${releases[0].date}). The date is when the release was published, not necessarily when the imagery was captured.</p>`;
          const r = releases.find(x => x.id === cur);
          IB.mapView.setImagery(id, { release: cur, releaseDate: r && r.date });
        } catch {
          timeEl.innerHTML = `<p class="imagery-note">Couldn't load Wayback releases (offline?).</p>`;
        }
      }
    }

    sel.addEventListener("change", () => renderTime(sel.value));
    timeEl.addEventListener("click", e => {
      const y = e.target.closest("[data-year]");
      if (y) {
        timeEl.querySelectorAll("[data-year]").forEach(b => b.setAttribute("aria-pressed", String(b === y)));
        IB.mapView.setImagery(sel.value, { year: y.dataset.year });
      }
      const step = e.target.closest("[data-step]");
      if (step) {
        const inp = timeEl.querySelector("#imagery-date");
        const d = new Date(inp.value + "T00:00:00Z");
        d.setUTCDate(d.getUTCDate() + Number(step.dataset.step));
        const v = d.toISOString().slice(0, 10);
        if (v > inp.max || v < inp.min) return;
        inp.value = v;
        IB.mapView.setImagery(sel.value, { date: v, dateUser: true });
      }
    });
    timeEl.addEventListener("change", e => {
      if (e.target.id === "imagery-date" && e.target.value) IB.mapView.setImagery(sel.value, { date: e.target.value, dateUser: true });
      if (e.target.id === "wayback-select") {
        const o = e.target.selectedOptions[0];
        IB.mapView.setImagery(sel.value, { release: o.value, releaseDate: o.dataset.date });
      }
    });
    note.textContent = IB.imageryById[IB.mapView.state.imagery].attribution;
  }

  /* 3D terrain on/off and vertical exaggeration. */
  function terrain() {
    const wrap = document.getElementById("terrain-control");
    wrap.innerHTML = `
      <label class="toggle">3D terrain (T)<input type="checkbox" id="terrain-on"></label>
      <label class="slider-row">Exaggeration <output id="exag-out">${IB.mapView.state.exaggeration.toFixed(1)}×</output>
        <input type="range" id="exag" min="1" max="4" step="0.1" value="${IB.mapView.state.exaggeration}">
      </label>
      <p class="imagery-note">Elevation: AWS Terrain Tiles (SRTM-derived). Right-drag or Ctrl-drag to tilt and rotate.</p>`;
    const on = wrap.querySelector("#terrain-on");
    const ex = wrap.querySelector("#exag");
    on.addEventListener("change", () => IB.mapView.setTerrain(on.checked));
    ex.addEventListener("input", () => {
      wrap.querySelector("#exag-out").textContent = Number(ex.value).toFixed(1) + "×";
      if (IB.mapView.state.terrain) IB.mapView.setTerrain(true, Number(ex.value));
      else IB.mapView.state.exaggeration = Number(ex.value);
    });
    store.on("terrain:changed", ({ on: v }) => (on.checked = v));
  }

  /* Raster overlays with opacity sliders. */
  function rasterOverlays() {
    const wrap = document.getElementById("raster-overlays");
    wrap.innerHTML = IB.rasterOverlays.map(o => `
      <div class="ov-row">
        <label class="toggle">${util.esc(o.label)}<input type="checkbox" data-ov="${o.id}" ${o.visible ? "checked" : ""}></label>
        <input type="range" class="ov-opacity" data-ov-op="${o.id}" min="0" max="1" step="0.05" value="${o.opacity}" aria-label="${util.esc(o.label)} opacity">
      </div>`).join("");
    wrap.addEventListener("change", e => {
      const cb = e.target.closest("[data-ov]");
      if (cb) IB.mapView.setOverlay(cb.dataset.ov, { visible: cb.checked });
    });
    wrap.addEventListener("input", e => {
      const r = e.target.closest("[data-ov-op]");
      if (r) IB.mapView.setOverlay(r.dataset.ovOp, { opacity: Number(r.value) });
    });
  }

  function layerToggles() {
    const wrap = document.getElementById("layer-toggles");
    wrap.innerHTML = IB.mapView.overlays.map(o => `
      <label class="toggle">${util.esc(o.label)}<input type="checkbox" data-layer="${o.id}" ${o.visible ? "checked" : ""}></label>
    `).join("");
    wrap.addEventListener("change", e => {
      const cb = e.target.closest("[data-layer]");
      if (cb) store.emit("layer:toggled", { id: cb.dataset.layer, visible: cb.checked });
    });
  }

  function mineralFilters() {
    const wrap = document.getElementById("mineral-filters");
    const counts = util.countBy(data.sites, s => s.minerals);
    const render = () => {
      wrap.innerHTML = data.minerals.filter(m => counts.get(m.id)).map(m => `
        <button class="chip" data-mineral="${m.id}" aria-pressed="${store.state.activeMinerals.has(m.id)}" title="${util.esc(m.note)}">
          ${util.mineralDot(m.id)}${util.esc(m.label)}<span class="chip__count">${counts.get(m.id) || 0}</span>
        </button>`).join("");
    };
    render();
    wrap.addEventListener("click", e => {
      const chip = e.target.closest("[data-mineral]");
      if (chip) store.toggleMineral(chip.dataset.mineral);
    });
    document.getElementById("minerals-all").addEventListener("click", () => {
      const allOn = store.state.activeMinerals.size === data.minerals.length;
      store.setMinerals(allOn ? [] : data.minerals.map(m => m.id));
    });
    store.on("filters:changed", render);
  }

  function legend() {
    document.getElementById("confidence-legend").innerHTML =
      data.confidence.map(c => `<div class="legend__row" title="${util.esc(c.description)}"><span class="dot" style="background:${c.color}"></span>${util.esc(c.label)}</div>`).join("") +
      `<div class="legend__row" style="margin-top:6px;color:var(--text-2)"><span class="site-marker is-dashed" style="width:12px;height:12px;background:#777;box-shadow:none"></span>Dashed ring = unverified site</div>` +
      `<div class="legend__row" style="color:var(--text-2)"><span class="inst-marker" style="width:14px;height:14px;font-size:8px">N</span>Installation (G/A/N/T/F); dashed = historical</div>` +
      Object.values(data.attributionTypes).map(t => `<div class="legend__row" style="color:var(--text-2)"><span class="inc-marker" style="--c:${t.color};width:9px;height:9px;margin:2px"></span>Incident: ${util.esc(t.label)}</div>`).join("");
  }

  function boundaryStatus() {
    const el = document.getElementById("boundary-status");
    el.textContent = "Loading district boundaries…";
    store.on("boundaries:status", ({ message }) => { el.textContent = message; });
  }

  function railToggle() {
    const rail = document.getElementById("rail");
    const btn = document.getElementById("rail-toggle");
    const set = collapsed => {
      rail.classList.toggle("is-collapsed", collapsed);
      btn.classList.toggle("is-collapsed", collapsed);
      btn.setAttribute("aria-expanded", String(!collapsed));
    };
    btn.addEventListener("click", () => set(!rail.classList.contains("is-collapsed")));
    // Start collapsed on small screens so the map is visible.
    if (window.matchMedia("(max-width: 860px)").matches) set(true);
  }

  function init() {
    // Raster/terrain controls need the map style; data controls can render immediately.
    store.on("map:ready", () => { imagery(); terrain(); rasterOverlays(); });
    layerToggles();
    mineralFilters();
    legend();
    boundaryStatus();
    railToggle();
  }

  return { init };
})();
