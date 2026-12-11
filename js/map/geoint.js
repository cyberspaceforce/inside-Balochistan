/**
 * GEOINT toolkit for the map:
 *   HUD (DD / DMS / MGRS, elevation, heading, tilt, UTC), marker tooltips, toolbar,
 *   distance & area measurement, elevation profile, distance rings, swipe comparison,
 *   annotated PNG export, keyboard shortcuts.
 *
 * Analytical tools only. Nothing here locates or tracks people or units.
 */
window.IB = window.IB || {};

IB.geoint = (function () {
  const { util, store } = IB;
  let map, tool = null;                       // tool: "distance" | "area" | "rings" | null
  let pts = [];                               // [lng, lat] points of the active measurement
  let ringCentre = null;
  let compare = null;                         // { map, container, slider, pos }
  const RING_KM = [10, 25, 50, 100];
  const R = 6371.0088;                        // mean Earth radius, km

  /* ---------------------------------------------------------------- geodesy */

  const rad = d => (d * Math.PI) / 180;
  const deg = r => (r * 180) / Math.PI;

  function haversine([lng1, lat1], [lng2, lat2]) {
    const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function bearing([lng1, lat1], [lng2, lat2]) {
    const y = Math.sin(rad(lng2 - lng1)) * Math.cos(rad(lat2));
    const x = Math.cos(rad(lat1)) * Math.sin(rad(lat2)) - Math.sin(rad(lat1)) * Math.cos(rad(lat2)) * Math.cos(rad(lng2 - lng1));
    return (deg(Math.atan2(y, x)) + 360) % 360;
  }

  function destination([lng, lat], km, brg) {
    const d = km / R, b = rad(brg), p1 = rad(lat), l1 = rad(lng);
    const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
    const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
    return [deg(l2), deg(p2)];
  }

  /** Spherical polygon area (km²), ring of [lng, lat]. */
  function sphericalArea(ring) {
    if (ring.length < 3) return 0;
    let total = 0;
    for (let i = 0; i < ring.length; i++) {
      const [l1, p1] = ring[i], [l2, p2] = ring[(i + 1) % ring.length];
      total += rad(l2 - l1) * (2 + Math.sin(rad(p1)) + Math.sin(rad(p2)));
    }
    return Math.abs((total * R * R) / 2);
  }

  const pathKm = p => p.slice(1).reduce((s, c, i) => s + haversine(p[i], c), 0);

  /* ------------------------------------------------------------- formatting */

  function dms(v, pos, neg) {
    const a = Math.abs(v), d = Math.floor(a), mf = (a - d) * 60, m = Math.floor(mf), s = ((mf - m) * 60).toFixed(1);
    return `${d}°${String(m).padStart(2, "0")}′${s.padStart(4, "0")}″${v >= 0 ? pos : neg}`;
  }

  function mgrs(lng, lat) {
    try { return window.mgrs ? window.mgrs.forward([lng, lat], 5).replace(/^(\d+[A-Z])([A-Z]{2})(\d{5})(\d{5})$/, "$1 $2 $3 $4") : "n/a"; }
    catch { return "n/a"; }
  }

  const km = v => (v < 1 ? `${Math.round(v * 1000)} m` : `${v.toFixed(v < 100 ? 2 : 1)} km`);

  /* ---------------------------------------------------------------- HUD */

  function initHud() {
    const hud = document.getElementById("geo-hud");
    const set = (k, v) => { const el = hud.querySelector(`[data-k="${k}"]`); if (el) el.textContent = v; };
    let last = null;

    const update = () => {
      set("zoom", map.getZoom().toFixed(2));
      set("hdg", `${String(Math.round((map.getBearing() + 360) % 360)).padStart(3, "0")}°`);
      set("tilt", `${Math.round(map.getPitch())}°`);
    };
    map.on("move", update);
    update();

    map.on("mousemove", e => {
      const { lng, lat } = e.lngLat;
      last = [lng, lat];
      set("lat", lat.toFixed(5));
      set("lng", lng.toFixed(5));
      set("dms", `${dms(lat, "N", "S")}  ${dms(lng, "E", "W")}`);
      set("mgrs", mgrs(lng, lat));
      const el = IB.mapView.elevationAt(e.lngLat);
      set("elev", el == null ? "3D off" : `${Math.round(el)} m`);
      if (tool) drawPreview([lng, lat]);
    });

    const clock = () => set("utc", new Date().toISOString().slice(11, 19) + "Z");
    clock();
    setInterval(clock, 1000);

    store.on("imagery:changed", ({ id, opts }) => set("src", imageryLabel(id, opts)));
    set("src", imageryLabel(IB.mapView.state.imagery, IB.mapView.state.imageryOpts));

    // Click the coordinate block to copy the cursor position.
    hud.querySelector('[data-k="mgrs"]').parentElement.addEventListener("click", () => {
      if (!last) return;
      navigator.clipboard && navigator.clipboard.writeText(`${last[1].toFixed(5)}, ${last[0].toFixed(5)} | MGRS ${mgrs(last[0], last[1])}`);
      flash("Coordinates copied");
    });
  }

  function imageryLabel(id, o) {
    const p = IB.imageryById[id];
    if (!p) return "";
    const t = p.time ? ({ year: o.year, date: o.date, release: o.releaseDate || o.release }[p.time.kind] || "") : "";
    return `${p.label.split(" (")[0]}${t ? " · " + t : ""}`.toUpperCase();
  }

  /* ---------------------------------------------------------------- tooltip */

  function initTooltips() {
    const tipEl = document.getElementById("map-tip");
    const container = map.getContainer();
    container.addEventListener("mouseover", e => {
      const t = e.target.closest(".has-tip");
      if (!t) return;
      tipEl.textContent = t.dataset.tip;
      tipEl.hidden = false;
    });
    container.addEventListener("mousemove", e => {
      if (tipEl.hidden) return;
      const r = container.getBoundingClientRect();
      tipEl.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 14}px)`;
    });
    container.addEventListener("mouseout", e => { if (e.target.closest(".has-tip")) tipEl.hidden = true; });
  }

  /* --------------------------------------------------------- measure layers */

  function initToolLayers() {
    map.addSource("tool", { type: "geojson", data: fc([]) });
    map.addLayer({ id: "tool-fill", type: "fill", source: "tool", filter: ["==", ["geometry-type"], "Polygon"], paint: { "fill-color": "#f0bd4f", "fill-opacity": ["case", ["has", "ring"], 0.04, 0.15] } });
    map.addLayer({ id: "tool-casing", type: "line", source: "tool", filter: ["any", ["==", ["geometry-type"], "LineString"], ["==", ["geometry-type"], "Polygon"]],
      layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#0a0c08", "line-width": 5, "line-opacity": 0.75 } });
    map.addLayer({ id: "tool-line", type: "line", source: "tool", layout: { "line-join": "round" }, filter: ["any", ["==", ["geometry-type"], "LineString"], ["==", ["geometry-type"], "Polygon"]],
      paint: { "line-color": ["case", ["has", "ring"], "#7fd0e0", "#f0bd4f"], "line-width": 2.5, "line-dasharray": [3, 2] } });
    map.addLayer({ id: "tool-pts", type: "circle", source: "tool", filter: ["==", ["geometry-type"], "Point"],
      paint: { "circle-radius": 4.5, "circle-color": "#0a0c08", "circle-stroke-color": "#f0bd4f", "circle-stroke-width": 2 } });
  }

  const fc = features => ({ type: "FeatureCollection", features });
  const feat = (geometry, properties = {}) => ({ type: "Feature", properties, geometry });

  function setToolData(features) {
    map.getSource("tool").setData(fc(features));
    // GeoJSON sources update on a worker; force a frame once the tile is rebuilt
    // so the geometry shows without waiting for the next camera move.
    map.triggerRepaint();
    map.once("sourcedata", () => map.triggerRepaint());
  }

  function drawPreview(cursor) {
    if (tool === "distance" || tool === "area") {
      const p = cursor ? [...pts, cursor] : pts;
      const f = p.map(c => feat({ type: "Point", coordinates: c }));
      if (p.length > 1) f.push(feat(tool === "area" && p.length > 2 ? { type: "Polygon", coordinates: [[...p, p[0]]] } : { type: "LineString", coordinates: p }));
      setToolData(f);
      readout(p);
    }
  }

  function readout(p) {
    const box = document.getElementById("tool-readout");
    if (tool === "distance") {
      const total = pathKm(p);
      const last = p.length > 1 ? `<div>Last leg <b>${km(haversine(p[p.length - 2], p[p.length - 1]))}</b> · bearing <b>${Math.round(bearing(p[p.length - 2], p[p.length - 1]))}°</b></div>` : "";
      box.innerHTML = `<div class="tr-title">Distance</div><div class="tr-big">${km(total)}</div>${last}
        <div class="tr-hint">Click to add points · double-click or Enter to finish · Esc to clear</div>
        ${pts.length > 1 ? `<button class="tr-btn" data-act="profile">Elevation profile</button>` : ""}`;
    } else if (tool === "area") {
      const ring = p.length > 2 ? p : [];
      box.innerHTML = `<div class="tr-title">Area</div><div class="tr-big">${ring.length ? sphericalArea(ring).toFixed(1) + " km²" : "—"}</div>
        <div>Perimeter <b>${ring.length ? km(pathKm([...ring, ring[0]])) : "—"}</b></div>
        <div class="tr-hint">Click to add vertices · double-click or Enter to close · Esc to clear</div>`;
    } else if (tool === "rings") {
      box.innerHTML = `<div class="tr-title">Distance rings</div>
        ${ringCentre ? `<div>Centre <b class="mono">${ringCentre[1].toFixed(4)}, ${ringCentre[0].toFixed(4)}</b></div><div>Rings: <b>${RING_KM.join(" / ")} km</b></div>` : ""}
        <div class="tr-hint">Click a point (e.g. a mine) to draw ${RING_KM.join(", ")} km rings, e.g. for distance to settlements or water sources.</div>`;
    }
    box.hidden = false;
  }

  /* ------------------------------------------------------------------ tools */

  function setTool(next) {
    if (tool === next) next = null;
    tool = next;
    pts = [];
    ringCentre = null;
    setToolData([]);
    document.querySelectorAll("[data-tool]").forEach(b => b.classList.toggle("is-on", b.dataset.tool === tool));
    map.getCanvas().style.cursor = tool ? "crosshair" : "";
    map.doubleClickZoom[tool ? "disable" : "enable"]();
    document.getElementById("tool-readout").hidden = !tool;
    document.getElementById("profile").hidden = true;
    if (tool) readout([]);
  }

  function handleClick(lnglat) {
    const c = Array.isArray(lnglat) ? lnglat : [lnglat.lng, lnglat.lat];
    if (tool === "distance" || tool === "area") {
      pts.push(c);
      drawPreview(null);
    } else if (tool === "rings") {
      ringCentre = c;
      const features = RING_KM.map(r => {
        const ring = [];
        for (let b = 0; b <= 360; b += 4) ring.push(destination(c, r, b));
        return feat({ type: "Polygon", coordinates: [ring] }, { ring: r });
      });
      features.push(feat({ type: "Point", coordinates: c }));
      setToolData(features);
      readout([]);
      // Fit the largest ring.
      const outer = features[RING_KM.length - 1].geometry.coordinates[0];
      const xs = outer.map(p => p[0]), ys = outer.map(p => p[1]);
      map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 80, duration: 900 });
    }
  }

  function finish() {
    if ((tool === "distance" || tool === "area") && pts.length > 1) drawPreview(null);
  }

  /* -------------------------------------------------------- elevation profile */

  function profile() {
    if (pts.length < 2) return;
    if (!IB.mapView.state.terrain) {
      IB.mapView.setTerrain(true);
      flash("3D terrain enabled for elevation sampling…");
      map.once("idle", () => setTimeout(profile, 300));
      return;
    }
    const N = 120, total = pathKm(pts), samples = [];
    const legs = pts.slice(1).map((c, i) => ({ a: pts[i], b: c, d: haversine(pts[i], c) }));
    for (let i = 0; i <= N; i++) {
      let t = (i / N) * total, j = 0;
      while (j < legs.length - 1 && t > legs[j].d) { t -= legs[j].d; j++; }
      const { a, b, d } = legs[j], f = d ? Math.min(1, t / d) : 0;
      const p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      samples.push({ x: (i / N) * total, z: IB.mapView.elevationAt({ lng: p[0], lat: p[1] }) });
    }
    const valid = samples.filter(s => s.z != null);
    const box = document.getElementById("profile");
    if (!valid.length) { box.hidden = false; box.innerHTML = `<div class="tr-title">Elevation profile</div><p>Terrain tiles still loading. Try again in a moment.</p>`; return; }
    const zmin = Math.min(...valid.map(s => s.z)), zmax = Math.max(...valid.map(s => s.z));
    const W = 560, H = 150, pad = 28;
    const X = x => pad + (x / total) * (W - pad - 8);
    const Y = z => H - 18 - ((z - zmin) / Math.max(1, zmax - zmin)) * (H - 36);
    const path = valid.map((s, i) => `${i ? "L" : "M"}${X(s.x).toFixed(1)},${Y(s.z).toFixed(1)}`).join("");
    const area = `${path}L${X(valid[valid.length - 1].x)},${H - 18}L${X(valid[0].x)},${H - 18}Z`;
    let gain = 0, loss = 0;
    valid.slice(1).forEach((s, i) => { const d = s.z - valid[i].z; d > 0 ? (gain += d) : (loss -= d); });
    box.innerHTML = `
      <div class="tr-title">Elevation profile <button class="tr-x" data-act="close-profile" aria-label="Close">×</button></div>
      <svg viewBox="0 0 ${W} ${H}" class="profile-svg" role="img" aria-label="Elevation profile">
        <path d="${area}" fill="rgba(212,162,58,.18)"/><path d="${path}" fill="none" stroke="#f0bd4f" stroke-width="1.6"/>
        <text x="${pad}" y="12">${Math.round(zmax)} m</text><text x="${pad}" y="${H - 22}">${Math.round(zmin)} m</text>
        <text x="${W - 8}" y="${H - 4}" text-anchor="end">${km(total)}</text><text x="${pad}" y="${H - 4}">0</text>
      </svg>
      <div class="profile-stats">Min <b>${Math.round(zmin)} m</b> · Max <b>${Math.round(zmax)} m</b> · Gain <b>${Math.round(gain)} m</b> · Loss <b>${Math.round(loss)} m</b></div>
      <div class="tr-hint">Sampled from Terrarium DEM (SRTM-derived, ~30–90 m). Indicative only.</div>`;
    box.hidden = false;
  }

  /* ---------------------------------------------------------------- compare */

  function toggleCompare() {
    if (compare) { closeCompare(); return; }
    const host = map.getContainer().parentElement;
    const container = document.createElement("div");
    container.id = "map-compare";
    container.className = "map-compare";
    // Insert directly after the main WebGL canvas, so DOM markers (added later in the same
    // container) stay above both halves of the swipe.
    map.getCanvas().after(container);

    const right = { id: "s2", opts: { year: "2018" } };
    const style = IB.mapView.baseStyle();
    const p = IB.imageryById[right.id];
    style.sources.imagery = { type: "raster", tiles: p.tiles({ ...IB.mapView.state.imageryOpts, ...right.opts }), tileSize: 256, maxzoom: p.maxzoom };
    style.layers.forEach(l => { if (l.id.startsWith("ov-")) l.layout = { visibility: "none" }; });

    const cmap = new maplibregl.Map({
      container, style, interactive: false, attributionControl: false,
      center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch(), maxPitch: 80
    });
    cmap.on("load", () => {
      if (IB.mapView.state.terrain) cmap.setTerrain({ source: "dem", exaggeration: IB.mapView.state.exaggeration });
      // Mirror vector context layers (boundaries, grid) so both halves read the same.
      const main = map.getStyle();
      ["province", "districts", "graticule"].forEach(id => { if (main.sources[id]) cmap.addSource(id, main.sources[id]); });
      main.layers.filter(l => ["district-line", "province-glow", "province-line", "graticule"].includes(l.id))
        .forEach(l => cmap.getSource(l.source) && cmap.addLayer(l));
    });
    const sync = () => cmap.jumpTo({ center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() });
    map.on("move", sync);
    const onTerrain = ({ on, exaggeration }) => cmap.loaded() && cmap.setTerrain(on ? { source: "dem", exaggeration } : null);
    store.on("terrain:changed", onTerrain);

    const slider = document.createElement("div");
    slider.className = "swipe";
    slider.innerHTML = `<div class="swipe__bar"></div><div class="swipe__knob">◀ ▶</div>
      <div class="swipe__labels"><span class="swipe__l">LEFT: ${util.esc(imageryLabel(IB.mapView.state.imagery, IB.mapView.state.imageryOpts))}</span>
      <span class="swipe__r">RIGHT: <select class="swipe__sel" aria-label="Comparison imagery">${compareOptions(right)}</select></span></div>`;
    host.appendChild(slider);

    compare = { map: cmap, container, slider, pos: 0.5, sync, onTerrain, right };
    position(0.5);

    const knob = slider.querySelector(".swipe__knob");
    let dragging = false;
    knob.addEventListener("pointerdown", e => { dragging = true; knob.setPointerCapture(e.pointerId); });
    knob.addEventListener("pointermove", e => {
      if (!dragging) return;
      const r = host.getBoundingClientRect();
      position(Math.min(0.97, Math.max(0.03, (e.clientX - r.left) / r.width)));
    });
    knob.addEventListener("pointerup", () => (dragging = false));

    slider.querySelector(".swipe__sel").addEventListener("change", e => {
      const [id, key, val] = e.target.value.split("|");
      const prov = IB.imageryById[id];
      const opts = { ...IB.mapView.state.imageryOpts, ...(key ? { [key]: val } : {}) };
      const src = cmap.getSource("imagery");
      if (src && src.setTiles) src.setTiles(prov.tiles(opts));
    });
    store.on("imagery:changed", ({ id, opts }) => {
      if (compare) compare.slider.querySelector(".swipe__l").textContent = "LEFT: " + imageryLabel(id, opts);
    });
    document.querySelector('[data-tool-btn="compare"]').classList.add("is-on");
  }

  function compareOptions(right) {
    const opts = [];
    IB.imagery.forEach(p => {
      if (p.time && p.time.kind === "year") p.time.options.forEach(y => opts.push([`${p.id}|year|${y}`, `${p.label} ${y}`]));
      else if (p.time && p.time.kind === "release") (IB._wayback || []).filter((r, i) => i % 12 === 0).forEach(r => opts.push([`${p.id}|release|${r.id}`, `Wayback ${r.date}`]));
      else if (!p.time) opts.push([`${p.id}||`, p.label]);
    });
    const sel = `${right.id}|year|${right.opts.year}`;
    return opts.map(([v, l]) => `<option value="${v}"${v === sel ? " selected" : ""}>${util.esc(l)}</option>`).join("");
  }

  function position(f) {
    compare.pos = f;
    const pct = (f * 100).toFixed(2) + "%";
    compare.container.style.clipPath = `inset(0 0 0 ${pct})`;
    compare.slider.style.setProperty("--x", pct);
  }

  function closeCompare() {
    map.off("move", compare.sync);
    compare.map.remove();
    compare.container.remove();
    compare.slider.remove();
    compare = null;
    document.querySelector('[data-tool-btn="compare"]').classList.remove("is-on");
  }

  /* ----------------------------------------------------------------- export */

  function exportPng() {
    const src = map.getCanvas();
    const ratio = src.width / src.clientWidth;
    const out = document.createElement("canvas");
    out.width = src.width;
    out.height = src.height + Math.round(46 * ratio);
    const ctx = out.getContext("2d");
    ctx.fillStyle = "#0a0c08";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(src, 0, 0);

    // HTML markers are not part of the WebGL canvas; redraw them as simple shapes.
    const box = map.getContainer().getBoundingClientRect();
    const draw = (sel, fn) => document.querySelectorAll(sel).forEach(el => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      fn((r.left + r.width / 2 - box.left) * ratio, (r.top + r.height / 2 - box.top) * ratio, el);
    });
    draw(".maplibregl-marker.site-marker", (x, y, el) => {
      ctx.beginPath(); ctx.arc(x, y, 7 * ratio, 0, Math.PI * 2);
      ctx.fillStyle = getComputedStyle(el).backgroundColor || "#d4a23a"; ctx.fill();
      ctx.lineWidth = 2 * ratio; ctx.strokeStyle = "#fff"; ctx.stroke();
    });
    draw(".maplibregl-marker.inst-marker", (x, y, el) => {
      const s = 9 * ratio;
      ctx.fillStyle = "#2a0f0e"; ctx.fillRect(x - s, y - s, s * 2, s * 2);
      ctx.strokeStyle = "#e0574f"; ctx.lineWidth = 2 * ratio; ctx.strokeRect(x - s, y - s, s * 2, s * 2);
      ctx.fillStyle = "#ffd9d6"; ctx.font = `700 ${10 * ratio}px monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(el.textContent, x, y + ratio);
    });
    draw(".inc-wrap .inc-marker", (x, y, el) => {
      const s = 7 * ratio;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = getComputedStyle(el).getPropertyValue("--c").trim() || "#d9534f"; ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.restore();
    });
    draw(".hq-label .hq-dot", (x, y) => { ctx.beginPath(); ctx.arc(x, y, 3 * ratio, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); });

    // Footer stamp.
    const c = map.getCenter();
    const y0 = src.height;
    ctx.fillStyle = "#10130d"; ctx.fillRect(0, y0, out.width, out.height - y0);
    ctx.fillStyle = "#d4a23a"; ctx.fillRect(0, y0, out.width, 2 * ratio);
    ctx.font = `${12 * ratio}px monospace`; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "#e9e6d2";
    ctx.fillText(`INSIDE BALOCHISTAN · OSINT · CENTRE ${c.lat.toFixed(4)}, ${c.lng.toFixed(4)} · MGRS ${mgrs(c.lng, c.lat)} · Z${map.getZoom().toFixed(1)} · ${new Date().toISOString().slice(0, 16)}Z`, 12 * ratio, y0 + 16 * ratio);
    ctx.fillStyle = "#8d8f76";
    ctx.fillText(`${imageryLabel(IB.mapView.state.imagery, IB.mapView.state.imageryOpts)} · ${IB.imageryById[IB.mapView.state.imagery].attribution} · Positions approximate; installations town/district level.`, 12 * ratio, y0 + 33 * ratio);

    const a = document.createElement("a");
    a.download = `inside-balochistan-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.png`;
    a.href = out.toDataURL("image/png");
    a.click();
    flash("PNG exported");
  }

  /* ---------------------------------------------------------------- toolbar */

  function initToolbar() {
    const bar = document.getElementById("geo-toolbar");
    bar.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.tool) setTool(b.dataset.tool);
      const act = b.dataset.toolBtn;
      if (act === "terrain") IB.mapView.setTerrain(!IB.mapView.state.terrain);
      if (act === "compare") toggleCompare();
      if (act === "export") exportPng();
      if (act === "reset") IB.mapView.resetView();
      if (act === "north") map.easeTo({ bearing: 0, pitch: IB.mapView.state.terrain ? map.getPitch() : 0, duration: 700 });
    });
    store.on("terrain:changed", ({ on }) => bar.querySelector('[data-tool-btn="terrain"]').classList.toggle("is-on", on));

    document.getElementById("tool-readout").addEventListener("click", e => {
      if (e.target.closest('[data-act="profile"]')) profile();
    });
    document.getElementById("profile").addEventListener("click", e => {
      if (e.target.closest('[data-act="close-profile"]')) document.getElementById("profile").hidden = true;
    });

    map.on("click", e => { if (tool) handleClick(e.lngLat); });
    map.on("dblclick", e => { if (tool) { e.preventDefault(); finish(); } });

    document.addEventListener("keydown", e => {
      if (/input|textarea|select/i.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (IB.store.state.view !== "explore") return;
      if (document.getElementById("view-explore").classList.contains("intro-open")) return;
      const k = e.key.toLowerCase();
      const actions = {
        escape: () => (compare && !tool ? closeCompare() : setTool(null)),
        enter: finish,
        t: () => IB.mapView.setTerrain(!IB.mapView.state.terrain),
        d: () => setTool("distance"),
        a: () => setTool("area"),
        r: () => setTool("rings"),
        c: toggleCompare,
        x: exportPng,
        n: () => map.easeTo({ bearing: 0, duration: 600 }),
        0: () => IB.mapView.resetView(),
        g: () => toggleLayerCheckbox("graticule"),
        h: () => toggleLayerCheckbox("hillshade"),
        m: () => toggleLayerCheckbox("heatmap")
      };
      if (actions[k]) { e.preventDefault(); actions[k](); }
    });
  }

  function toggleLayerCheckbox(id) {
    const cb = document.querySelector(`[data-layer="${id}"]`);
    if (cb) { cb.checked = !cb.checked; cb.dispatchEvent(new Event("change", { bubbles: true })); }
  }

  function flash(msg) {
    const el = document.getElementById("geo-flash");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(flash.t);
    flash.t = setTimeout(() => (el.hidden = true), 1800);
  }

  /* ------------------------------------------------------------------- init */

  function init() {
    store.on("map:ready", m => {
      map = m;
      initToolLayers();
      initHud();
      initTooltips();
      initToolbar();
      IB.loadWaybackReleases().catch(() => {});
    });
  }

  return {
    init,
    consumesClick: () => !!tool,
    activeTool: () => tool,
    handleClick,
    _geo: { haversine, sphericalArea, destination, bearing, mgrs }
  };
})();
