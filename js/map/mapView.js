/**
 * Map view (MapLibre GL JS). Owns the WebGL map, imagery, terrain, raster overlays and all data layers.
 * Talks to the rest of the app only through IB.store events, the same contract as the earlier
 * Leaflet version, so panel, search, dashboard and dossier are unchanged.
 *
 * Coordinates: app data is [lat, lng]; MapLibre wants [lng, lat]. Convert with ll().
 */
window.IB = window.IB || {};

IB.mapView = (function () {
  const { util, store, data } = IB;
  const BOUNDS = [[60.8, 24.8], [70.4, 32.2]];        // [sw lng/lat, ne lng/lat]
  const ll = ([lat, lng]) => [lng, lat];

  let map;
  let districtFC = null;
  const markers = { sites: {}, installations: {}, incidents: {}, hq: [] };
  const state = {
    imagery: "esri",
    imageryOpts: { year: "2024", date: null, release: null },
    terrain: false,
    exaggeration: 1.6,
    selectedDistrictFid: null,
    layerVisible: {}
  };

  /** Toggleable layers shown in the controls panel. */
  const overlays = [
    { id: "sites",         label: "Mining & mineral sites",              visible: true },
    { id: "installations", label: "Military installations (documented)", visible: true },
    { id: "incidents",     label: "Conflict & rights incidents",         visible: true },
    { id: "heatmap",       label: "Activity density (heatmap)",          visible: false },
    { id: "districts",     label: "District boundaries",                 visible: true },
    { id: "province",      label: "Province outline",                    visible: true },
    { id: "hq",            label: "District HQ labels",                  visible: true },
    { id: "hillshade",     label: "Hillshade relief",                    visible: false },
    { id: "graticule",     label: "Coordinate grid (1°)",               visible: false }
  ];
  overlays.forEach(o => (state.layerVisible[o.id] = o.visible));

  /* ------------------------------------------------------------------ init */

  function init() {
    map = new maplibregl.Map({
      container: "map",
      style: baseStyle(),
      bounds: BOUNDS,
      fitBoundsOptions: { padding: fitPadding() },
      maxBounds: [[52, 19], [79, 38]],
      minZoom: 4.5,
      maxPitch: 80,
      attributionControl: false,
      preserveDrawingBuffer: true,   // needed for PNG export
      hash: false
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true, showCompass: true }), "bottom-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric", maxWidth: 140 }), "bottom-right");
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

    map.on("load", () => {
      addDataLayers();
      renderSites();
      renderInstallations();
      renderIncidents();
      renderHqLabels();
      applyFilters();
      loadBoundaries();
      bindEvents();
      // Start the attribution collapsed to its (i) button; it still opens on click.
      const attrib = map.getContainer().querySelector(".maplibregl-ctrl-attrib");
      if (attrib) attrib.classList.remove("maplibregl-compact-show");
      store.emit("map:ready", map);
    });

    map.on("click", e => {
      if (IB.geoint && IB.geoint.consumesClick()) return;
      const hits = map.getLayer("district-fill") ? map.queryRenderedFeatures(e.point, { layers: ["district-fill"] }) : [];
      if (hits.length) {
        const f = hits[0];
        store.select("district", f.properties.ibDistrictId || "__unmatched__:" + f.properties.shapeName);
      } else {
        store.deselect();
      }
    });

    let hoverId = null;
    map.on("mousemove", "district-fill", e => {
      if (!e.features.length) return;
      if (hoverId !== null) map.setFeatureState({ source: "districts", id: hoverId }, { hover: false });
      hoverId = e.features[0].id;
      map.setFeatureState({ source: "districts", id: hoverId }, { hover: true });
      if (!(IB.geoint && IB.geoint.activeTool())) map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", "district-fill", () => {
      if (hoverId !== null) map.setFeatureState({ source: "districts", id: hoverId }, { hover: false });
      hoverId = null;
      if (!(IB.geoint && IB.geoint.activeTool())) map.getCanvas().style.cursor = "";
    });

    const far = () => map.getContainer().classList.toggle("is-far", map.getZoom() < 5.6);
    map.on("zoom", far);
    map.once("idle", far);
  }

  /* --------------------------------------------------------------- style */

  const imageryPaint = { "raster-saturation": -0.08, "raster-contrast": 0.06, "raster-fade-duration": 250 };

  function baseStyle() {
    const p = IB.imageryById[state.imagery];
    const sources = {
      imagery: { type: "raster", tiles: p.tiles(state.imageryOpts), tileSize: 256, maxzoom: p.maxzoom, attribution: p.attribution },
      dem: { type: "raster-dem", tiles: IB.dem.tiles, encoding: IB.dem.encoding, tileSize: 256, maxzoom: IB.dem.maxzoom, attribution: IB.dem.attribution },
      "dem-hs": { type: "raster-dem", tiles: IB.dem.tiles, encoding: IB.dem.encoding, tileSize: 256, maxzoom: IB.dem.maxzoom }
    };
    const layers = [
      { id: "bg", type: "background", paint: { "background-color": "#0a0c08" } },
      { id: "imagery", type: "raster", source: "imagery", paint: imageryPaint },
      {
        id: "hillshade", type: "hillshade", source: "dem-hs",
        layout: { visibility: state.layerVisible.hillshade ? "visible" : "none" },
        paint: { "hillshade-exaggeration": 0.55, "hillshade-shadow-color": "#0b0d07", "hillshade-highlight-color": "#e9e6d2", "hillshade-accent-color": "#3a3f25" }
      }
    ];
    IB.rasterOverlays.forEach(o => {
      sources["ov-" + o.id] = { type: "raster", tiles: o.tiles, tileSize: 256, maxzoom: o.maxzoom, attribution: o.attribution };
      layers.push({ id: "ov-" + o.id, type: "raster", source: "ov-" + o.id, layout: { visibility: o.visible ? "visible" : "none" }, paint: { "raster-opacity": o.opacity } });
    });
    return { version: 8, sources, layers };
  }

  /** Swap imagery in place: replacing the source keeps every other layer. */
  function setImagery(id, opts = {}) {
    const p = IB.imageryById[id];
    if (!p || !map) return;
    state.imagery = id;
    Object.assign(state.imageryOpts, opts);
    const tiles = p.tiles(state.imageryOpts);
    if (tiles.some(t => /undefined|null/.test(t))) return;   // waiting for a time value (e.g. Wayback release)
    map.removeLayer("imagery");
    map.removeSource("imagery");
    map.addSource("imagery", { type: "raster", tiles, tileSize: 256, maxzoom: p.maxzoom, attribution: p.attribution });
    map.addLayer({ id: "imagery", type: "raster", source: "imagery", paint: imageryPaint }, "hillshade");
    store.state.basemap = id;
    store.emit("imagery:changed", { id, opts: { ...state.imageryOpts } });
  }

  function setOverlay(id, { visible, opacity } = {}) {
    const layer = "ov-" + id;
    if (!map.getLayer(layer)) return;
    if (visible !== undefined) map.setLayoutProperty(layer, "visibility", visible ? "visible" : "none");
    if (opacity !== undefined) map.setPaintProperty(layer, "raster-opacity", opacity);
  }

  /* --------------------------------------------------------------- terrain */

  function setTerrain(on, exaggeration) {
    if (exaggeration !== undefined) state.exaggeration = exaggeration;
    const was = state.terrain;
    state.terrain = on;
    if (on) {
      map.setTerrain({ source: "dem", exaggeration: state.exaggeration });
      if (map.setSky) map.setSky({ "sky-color": "#1b2130", "horizon-color": "#4a4128", "fog-color": "#0a0c08", "sky-horizon-blend": 0.6, "horizon-fog-blend": 0.5, "fog-ground-blend": 0.35 });
      if (!was) map.easeTo({ pitch: 62, bearing: map.getBearing() || -18, duration: 1400 });
    } else {
      map.setTerrain(null);
      if (was) map.easeTo({ pitch: 0, bearing: 0, duration: 900 });
    }
    store.emit("terrain:changed", { on, exaggeration: state.exaggeration });
  }

  /** Elevation in metres at a lng/lat, available while 3D terrain is on. */
  function elevationAt(lngLat) {
    if (!state.terrain || !map.queryTerrainElevation) return null;
    const v = map.queryTerrainElevation(lngLat);
    return v == null ? null : v / state.exaggeration;
  }

  /* ------------------------------------------------------------ data layers */

  function addDataLayers() {
    // Graticule: 1° lines generated client-side; every 5° drawn heavier.
    const lines = [];
    for (let lng = 55; lng <= 76; lng++) lines.push({ type: "Feature", properties: { major: lng % 5 === 0 }, geometry: { type: "LineString", coordinates: [[lng, 20], [lng, 36]] } });
    for (let lat = 20; lat <= 36; lat++) lines.push({ type: "Feature", properties: { major: lat % 5 === 0 }, geometry: { type: "LineString", coordinates: [[55, lat], [76, lat]] } });
    map.addSource("graticule", { type: "geojson", data: { type: "FeatureCollection", features: lines } });
    map.addLayer({
      id: "graticule", type: "line", source: "graticule",
      layout: { visibility: vis("graticule") },
      paint: { "line-color": "#d4a23a", "line-opacity": ["case", ["get", "major"], 0.5, 0.22], "line-width": ["case", ["get", "major"], 1.2, 0.6], "line-dasharray": [4, 3] }
    });

    // Activity density: sites + installations + incidents (incidents weighted higher).
    const pt = (coords, w) => ({ type: "Feature", properties: { w }, geometry: { type: "Point", coordinates: ll(coords) } });
    const pts = [
      ...data.sites.map(s => pt(s.coords, 1)),
      ...data.installations.map(i => pt(i.coords, 1)),
      ...data.incidents.map(i => pt(data.districtById[i.district].hq, 1.5))
    ];
    map.addSource("density", { type: "geojson", data: { type: "FeatureCollection", features: pts } });
    map.addLayer({
      id: "heatmap", type: "heatmap", source: "density",
      layout: { visibility: vis("heatmap") },
      paint: {
        "heatmap-weight": ["get", "w"],
        "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 5, 30, 9, 70],
        "heatmap-intensity": 1.1,
        "heatmap-opacity": 0.75,
        "heatmap-color": ["interpolate", ["linear"], ["heatmap-density"], 0, "rgba(0,0,0,0)", 0.2, "rgba(107,122,58,0.55)", 0.45, "#d4a23a", 0.7, "#f07a2c", 1, "#d9534f"]
      }
    });
  }

  const vis = id => (state.layerVisible[id] ? "visible" : "none");

  async function loadBoundaries() {
    const result = await IB.boundaries.load();
    if (!result) return;
    districtFC = result.districts;
    map.addSource("province", { type: "geojson", data: result.province });
    map.addSource("districts", { type: "geojson", data: districtFC, generateId: true });

    const before = "graticule";
    map.addLayer({
      id: "district-fill", type: "fill", source: "districts",
      layout: { visibility: vis("districts") },
      paint: {
        "fill-color": "#d4a23a",
        "fill-opacity": ["case", ["boolean", ["feature-state", "selected"], false], 0.16, ["boolean", ["feature-state", "hover"], false], 0.09, 0.015]
      }
    }, before);
    map.addLayer({
      id: "district-line", type: "line", source: "districts",
      layout: { visibility: vis("districts") },
      paint: {
        "line-color": ["case", ["boolean", ["feature-state", "selected"], false], "#f0bd4f", "#e9e6d2"],
        "line-width": ["case", ["boolean", ["feature-state", "selected"], false], 2.6, 0.8],
        "line-opacity": ["case", ["boolean", ["feature-state", "selected"], false], 1, 0.45]
      }
    }, before);
    map.addLayer({ id: "province-glow", type: "line", source: "province", layout: { visibility: vis("province") }, paint: { "line-color": "#d4a23a", "line-width": 9, "line-opacity": 0.18, "line-blur": 6 } }, before);
    map.addLayer({ id: "province-line", type: "line", source: "province", layout: { visibility: vis("province") }, paint: { "line-color": "#f0bd4f", "line-width": 2.2, "line-opacity": 0.95 } }, before);

    const sel = store.state.selection;
    if (sel && sel.type === "district") highlightDistrict(sel.id);
  }

  /** generateId assigns ids by feature index, so the index is the feature-state id. */
  function districtFeature(id) {
    if (!districtFC) return null;
    const idx = districtFC.features.findIndex(f => f.properties.ibDistrictId === id);
    return idx < 0 ? null : { fid: idx, feature: districtFC.features[idx] };
  }

  function highlightDistrict(id) {
    if (!map.getSource("districts")) return null;
    if (state.selectedDistrictFid !== null) map.setFeatureState({ source: "districts", id: state.selectedDistrictFid }, { selected: false });
    state.selectedDistrictFid = null;
    const hit = id ? districtFeature(id) : null;
    if (hit) {
      state.selectedDistrictFid = hit.fid;
      map.setFeatureState({ source: "districts", id: hit.fid }, { selected: true });
    }
    return hit;
  }

  function bbox(geometry) {
    const polys = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
    let b = [Infinity, Infinity, -Infinity, -Infinity];
    polys.forEach(p => p[0].forEach(([x, y]) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }));
    return [[b[0], b[1]], [b[2], b[3]]];
  }

  /* --------------------------------------------------------------- markers */

  function addMarker(el, lnglat, onClick, label) {
    el.addEventListener("click", e => {
      e.stopPropagation();
      if (IB.geoint && IB.geoint.consumesClick()) { IB.geoint.handleClick(lnglat); return; }
      onClick();
    });
    if (label) { el.dataset.tip = label; el.classList.add("has-tip"); }
    return new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(lnglat);
  }

  function renderSites() {
    data.sites.forEach(site => {
      const el = document.createElement("div");
      const colors = site.minerals.map(m => data.mineralById[m].color);
      el.className = "site-marker" + (site.confidence === "unverified" ? " is-dashed" : "");
      el.dataset.site = site.id;
      el.style.background = colors.length > 1
        ? `conic-gradient(${colors.map((c, i, a) => `${c} ${(i / a.length) * 100}% ${((i + 1) / a.length) * 100}%`).join(",")})`
        : colors[0];
      markers.sites[site.id] = addMarker(el, ll(site.coords), () => store.select("site", site.id),
        `${site.name} · ${site.minerals.map(m => data.mineralById[m].label).join(" / ")}`);
    });
  }

  function renderInstallations() {
    data.installations.forEach(inst => {
      const el = document.createElement("div");
      el.className = "inst-marker" + (inst.status === "historical" ? " is-historical" : "");
      el.textContent = data.installationTypes[inst.type].glyph;
      el.dataset.inst = inst.id;
      const coarse = inst.coords.map(v => Math.round(v * 10) / 10);   // never finer than 0.1°
      markers.installations[inst.id] = addMarker(el, ll(coarse), () => store.select("installation", inst.id),
        `${inst.name} · ${data.installationTypes[inst.type].label}`);
    });
  }

  function renderIncidents() {
    // Several incidents can share a district HQ: fan them out in a small ring.
    const perDistrict = {};
    data.incidents.forEach(inc => {
      const d = data.districtById[inc.district];
      const n = (perDistrict[inc.district] = (perDistrict[inc.district] || 0) + 1) - 1;
      const angle = n * 1.1, r = n ? 0.12 + n * 0.03 : 0;
      const pos = [d.hq[0] - 0.15 + r * Math.sin(angle), d.hq[1] + 0.15 + r * Math.cos(angle)];
      const el = document.createElement("div");
      el.className = "inc-wrap";
      el.dataset.inc = inc.id;
      el.innerHTML = `<div class="inc-marker" style="--c:${data.attributionTypes[inc.attribution].color}"></div>`;
      markers.incidents[inc.id] = addMarker(el, ll(pos), () => store.select("incident", inc.id), `${inc.date} · ${inc.title}`);
    });
  }

  function renderHqLabels() {
    data.districts.forEach(d => {
      const el = document.createElement("div");
      el.className = "hq-label";
      el.innerHTML = `<span class="hq-dot"></span><span class="hq-text">${util.esc(d.name)}</span>`;
      el.addEventListener("click", e => {
        e.stopPropagation();
        if (IB.geoint && IB.geoint.consumesClick()) { IB.geoint.handleClick(ll(d.hq)); return; }
        store.select("district", d.id);
      });
      markers.hq.push(new maplibregl.Marker({ element: el, anchor: "left", offset: [-4, 0] }).setLngLat(ll(d.hq)));
    });
  }

  function showGroup(group, show) {
    const list = Array.isArray(markers[group]) ? markers[group] : Object.values(markers[group]);
    list.forEach(m => (show ? m.addTo(map) : m.remove()));
  }

  function applyFilters() {
    data.sites.forEach(site => {
      const m = markers.sites[site.id];
      state.layerVisible.sites && store.isSiteVisible(site) ? m.addTo(map) : m.remove();
    });
    showGroup("installations", state.layerVisible.installations);
    showGroup("incidents", state.layerVisible.incidents);
    showGroup("hq", state.layerVisible.hq);
  }

  function setLayerVisible(id, visible) {
    state.layerVisible[id] = visible;
    const glLayers = {
      districts: ["district-fill", "district-line"],
      province: ["province-line", "province-glow"],
      heatmap: ["heatmap"],
      hillshade: ["hillshade"],
      graticule: ["graticule"]
    }[id];
    if (glLayers) glLayers.forEach(l => map.getLayer(l) && map.setLayoutProperty(l, "visibility", visible ? "visible" : "none"));
    else applyFilters();
  }

  /* ------------------------------------------------------------- selection */

  function markActive(selector) {
    document.querySelectorAll(".maplibregl-marker.is-active, .maplibregl-marker .is-active").forEach(el => el.classList.remove("is-active"));
    if (selector) document.querySelectorAll(selector).forEach(el => el.classList.add("is-active"));
  }

  function fly(lnglat, zoom) {
    map.flyTo({ center: lnglat, zoom, padding: focusPadding(), duration: 1500, essential: true, pitch: state.terrain ? 58 : 0 });
  }

  function focusSite(id) {
    const site = data.siteById[id];
    if (!site) return;
    if (!store.isSiteVisible(site)) store.setMinerals([...store.state.activeMinerals, ...site.minerals]);
    markActive(`.site-marker[data-site="${id}"]`);
    highlightDistrict(site.district);
    fly(ll(site.coords), 10.5);
  }

  // Installations: coarse by design; never zoom past town level.
  function focusInstallation(id) {
    const inst = data.installationById[id];
    if (!inst) return;
    markActive(`.inst-marker[data-inst="${id}"]`);
    highlightDistrict(inst.district);
    fly(markers.installations[id].getLngLat().toArray(), inst.precision === "district" ? 7.5 : 9);
  }

  function focusIncident(id) {
    const inc = data.incidentById[id];
    if (!inc) return;
    markActive(`.inc-wrap[data-inc="${id}"]`);
    highlightDistrict(inc.district);
    fly(markers.incidents[id].getLngLat().toArray(), 8);
  }

  function focusDistrict(id) {
    markActive(null);
    const hit = highlightDistrict(id);
    if (hit) map.fitBounds(bbox(hit.feature.geometry), { padding: focusPadding(), duration: 1500, pitch: state.terrain ? 50 : 0 });
    else if (data.districtById[id]) fly(ll(data.districtById[id].hq), 8);
  }

  function bindEvents() {
    store.on("filters:changed", applyFilters);
    store.on("layer:toggled", ({ id, visible }) => setLayerVisible(id, visible));
    store.on("select", ({ type, id }) => {
      if (type === "site") focusSite(id);
      if (type === "installation") focusInstallation(id);
      if (type === "incident") focusIncident(id);
      if (type === "district" && !id.startsWith("__unmatched__")) focusDistrict(id);
    });
    store.on("deselect", () => { markActive(null); highlightDistrict(null); });
    store.on("view:changed", view => { if (view === "explore") map.resize(); });
  }

  /* ---------------------------------------------------------------- framing */

  const isWide = () => window.matchMedia("(min-width: 861px)").matches;

  function fitPadding() {
    return isWide() ? { top: 30, bottom: 80, left: 330, right: 30 } : { top: 20, bottom: 60, left: 20, right: 20 };
  }

  function focusPadding() {
    const h = map ? map.getContainer().clientHeight : 800;
    return isWide() ? { top: 60, bottom: 90, left: 330, right: 440 } : { top: 20, bottom: Math.round(h * 0.62), left: 20, right: 20 };
  }

  function resetView() {
    map.fitBounds(BOUNDS, { padding: fitPadding(), duration: 1400, pitch: 0, bearing: 0 });
  }

  return {
    init, overlays, resetView, setImagery, setOverlay, setTerrain, setLayerVisible, elevationAt, baseStyle,
    get map() { return map; },
    get state() { return state; },
    bounds: BOUNDS
  };
})();
