/**
 * Conflict & rights atlas: a research map for comparing districts and divisions.
 *
 * - Shade districts by one category (armed-group attacks, killings alleged against state
 *   forces, acknowledged state operations, enforced disappearances) and one measure.
 * - Hatching marks districts with NO RECORD in this dataset for that category.
 * - Pick divisions or districts (chips, checklist or map click) to compare them side by side.
 * - Records are drawn at the district centre with a small offset; they are not incident sites.
 *
 * Has its own MapLibre instance, created the first time the view is opened.
 */
window.IB = window.IB || {};

IB.atlas = (function () {
  const { util, data, store } = IB;
  const A = data.atlas;
  const CATS = A.categories;
  const CAT_IDS = Object.keys(CATS);
  const DIVISIONS = [...new Set(data.districts.map(d => d.division))];
  const polyOf = id => A.parentDistrict[id] || id;

  const state = {
    shade: "armed-group",          // category id, or "all"
    measure: "events",             // events | killed | disappeared | body:<key>
    years: new Set(A.years),
    show: new Set(CAT_IDS),        // categories drawn as points
    selected: new Set(),           // district ids
    noRecord: true,
    basemap: "dark",
    groupBy: "district",
    focus: null                    // event id highlighted in the list
  };

  let map = null, districtFC = null, labels = {}, hoverPoly = null;
  const $ = id => document.getElementById(id);

  /* ------------------------------------------------------------------ data */

  /** Body reports for a category: key -> rows. One key = one body, one period, one measure. */
  function bodyGroups(cat) {
    const m = new Map();
    A.aggregates.filter(r => !cat || r.category === cat).forEach(r => {
      const k = `${r.body} · ${r.period} · ${r.measure}`;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(r);
    });
    return new Map([...m].sort((a, b) => b[1][0].period.localeCompare(a[1][0].period) || a[0].localeCompare(b[0])));
  }
  const isBody = () => state.measure.startsWith("body:");
  const isMonthly = rows => /^\d{4}-\d{2}/.test(rows[0].period);

  const inYears = e => state.years.has(String(e.date).slice(0, 4));
  const inSelection = id => !state.selected.size || state.selected.has(id);
  const matchesShade = e => state.shade === "all" || e.category === state.shade;

  function recordsFor(filterSelection = true) {
    return A.events.filter(e => inYears(e) && (!filterSelection || inSelection(e.district)));
  }

  function measureOptions() {
    const o = [["events", "Recorded incidents"]];
    if (state.shade === "disappearance") o.push(["disappeared", "People disappeared (in incident records)"]);
    else o.push(["killed", "Reported deaths (sum of reported figures)"]);
    if (state.shade !== "all") bodyGroups(state.shade).forEach((rows, k) =>
      o.push(["body:" + k, `${rows[0].body} ${rows[0].period}: ${rows[0].measure}`, rows[0].body]));
    return o;
  }

  function measureLabel() {
    const o = measureOptions().find(x => x[0] === state.measure);
    return o ? o[1] : "";
  }

  function measureSelectHtml() {
    const opt = ([v, l]) => `<option value="${util.esc(v)}"${v === state.measure ? " selected" : ""}>${util.esc(l)}</option>`;
    const opts = measureOptions();
    const plain = opts.filter(o => !o[2]);
    const bodies = [...new Set(opts.filter(o => o[2]).map(o => o[2]))];
    return plain.map(opt).join("") + bodies.map(b =>
      `<optgroup label="${util.esc(b)}: district counts">${opts.filter(o => o[2] === b).map(opt).join("")}</optgroup>`).join("");
  }

  function bodyMethod() {
    const rows = bodyGroups().get(state.measure.slice(5)) || [];
    return rows.length ? `${rows[0].body}, ${rows[0].period}. ${rows.length} districts listed. ${rows[0].method}` : "";
  }

  /** district id -> value for the current shade + measure (ignores selection). */
  function values() {
    const v = Object.fromEntries(data.districts.map(d => [d.id, 0]));
    if (isBody()) {
      (bodyGroups().get(state.measure.slice(5)) || []).forEach(r => { v[r.district] = (v[r.district] || 0) + r.value; });
      return v;
    }
    recordsFor(false).filter(matchesShade).forEach(e => {
      if (!(e.district in v)) return;
      v[e.district] += state.measure === "killed" ? (e.killed || 0)
        : state.measure === "disappeared" ? (e.disappeared || 0) : 1;
    });
    return v;
  }

  /* -------------------------------------------------------------- controls */

  function renderControls() {
    const el = $("atlas-controls");
    const shadeOpts = [...CAT_IDS.map(id => [id, CATS[id].label, CATS[id].color]), ["all", "All recorded incidents", "#d9d4c0"]];
    const byDiv = DIVISIONS.map(div => ({ div, ds: data.districts.filter(d => d.division === div) }));

    el.innerHTML = `
      <section class="atl-sec">
        <h3 class="rail__title">Shade districts by</h3>
        <div class="atl-radios">${shadeOpts.map(([id, label, color]) => `
          <label class="atl-radio"><input type="radio" name="atl-shade" value="${id}"${state.shade === id ? " checked" : ""}>
            <span class="dot" style="background:${color}"></span>${util.esc(label)}</label>`).join("")}
        </div>
        <label class="atl-field">Measure
          <select class="input input--block" id="atl-measure">${measureSelectHtml()}</select>
        </label>
        ${isBody() ? `<p class="atl-hint atl-hint--body">${util.esc(bodyMethod())}</p>` : ""}
        <label class="atl-check"><input type="checkbox" id="atl-norecord"${state.noRecord ? " checked" : ""}> Hatch districts with ${isBody() ? "no figure in this report" : "no record"}</label>
      </section>

      <section class="atl-sec">
        <h3 class="rail__title">Years</h3>
        <div class="chips">${A.years.map(y => `<button class="chip" data-year="${y}" aria-pressed="${state.years.has(y)}">${y}</button>`).join("")}</div>
      </section>

      <section class="atl-sec">
        <h3 class="rail__title">Points on map</h3>
        <div class="chips">${CAT_IDS.map(id => `<button class="chip" data-show="${id}" aria-pressed="${state.show.has(id)}"><span class="dot" style="background:${CATS[id].color}"></span>${util.esc(CATS[id].short)}</button>`).join("")}</div>
      </section>

      <section class="atl-sec">
        <div class="atl-sec__head"><h3 class="rail__title">Pick areas</h3>
          <button class="atl-link" id="atl-clear"${state.selected.size ? "" : " hidden"}>Clear (${state.selected.size})</button></div>
        <p class="atl-hint">Pick whole divisions, tick districts, or click districts on the map.</p>
        <div class="chips">${DIVISIONS.map(div => {
          const ids = data.districts.filter(d => d.division === div).map(d => d.id);
          const on = ids.every(id => state.selected.has(id));
          return `<button class="chip atl-div" data-div="${util.esc(div)}" aria-pressed="${on}">${util.esc(div)}</button>`;
        }).join("")}</div>
        <div class="atl-list">${byDiv.map(({ div, ds }) => `
          <details${ds.some(d => state.selected.has(d.id)) ? " open" : ""}><summary>${util.esc(div)} <span class="muted">${ds.length}</span></summary>
            ${ds.map(d => `<label class="atl-check"><input type="checkbox" data-pick="${d.id}"${state.selected.has(d.id) ? " checked" : ""}> ${util.esc(d.name)}</label>`).join("")}
          </details>`).join("")}
        </div>
      </section>

      <section class="atl-sec">
        <h3 class="rail__title">Basemap</h3>
        <div class="chips">${[["dark", "Dark"], ["esri", "Satellite"]].map(([id, l]) =>
          `<button class="chip" data-basemap="${id}" aria-pressed="${state.basemap === id}">${l}</button>`).join("")}</div>
      </section>`;
  }

  function bindControls() {
    const el = $("atlas-controls");
    el.addEventListener("change", e => {
      const t = e.target;
      if (t.name === "atl-shade") {
        state.shade = t.value;
        if (!measureOptions().some(o => o[0] === state.measure)) state.measure = "events";
        renderControls();
      } else if (t.id === "atl-measure") { state.measure = t.value; renderControls(); }
      else if (t.id === "atl-norecord") state.noRecord = t.checked;
      else if (t.dataset.pick) { toggleDistricts([t.dataset.pick], t.checked); return; }
      update();
    });
    el.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.year) toggleIn(state.years, b.dataset.year, A.years.length);
      else if (b.dataset.show) toggleIn(state.show, b.dataset.show, CAT_IDS.length);
      else if (b.dataset.div) {
        const ids = data.districts.filter(d => d.division === b.dataset.div).map(d => d.id);
        toggleDistricts(ids, !ids.every(id => state.selected.has(id)));
        return;
      } else if (b.id === "atl-clear") { state.selected.clear(); }
      else if (b.dataset.basemap) { state.basemap = b.dataset.basemap; setBasemap(); }
      else return;
      renderControls();
      update();
    });
  }

  /** Toggle a value in a set, but never leave the set empty (clicking the last one is a no-op). */
  function toggleIn(set, v) {
    if (set.has(v)) { if (set.size > 1) set.delete(v); } else set.add(v);
  }

  function toggleDistricts(ids, on) {
    ids.forEach(id => on ? state.selected.add(id) : state.selected.delete(id));
    renderControls();
    update();
  }

  /* ------------------------------------------------------------------- map */

  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const shadeColor = () => state.shade === "all" ? "#d9d4c0" : CATS[state.shade].color;

  function basemapTiles() {
    return IB.imageryById[state.basemap].tiles({});
  }

  function ensureMap() {
    if (map) { map.resize(); return; }
    if (!window.maplibregl) return;
    map = new maplibregl.Map({
      container: "atlas-map",
      style: {
        version: 8,
        sources: { base: { type: "raster", tiles: basemapTiles(), tileSize: 256, attribution: IB.imageryById[state.basemap].attribution } },
        layers: [{ id: "bg", type: "background", paint: { "background-color": "#0b0d0a" } },
                 { id: "base", type: "raster", source: "base", paint: { "raster-saturation": -0.4, "raster-brightness-max": 0.75 } }]
      },
      bounds: [[60.8, 24.8], [70.4, 32.2]],
      fitBoundsOptions: { padding: 30 },
      minZoom: 4.5, maxZoom: 10, dragRotate: false, pitchWithRotate: false,
      attributionControl: false
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
    map.on("load", async () => {
      addHatch();
      const attrib = map.getContainer().querySelector(".maplibregl-ctrl-attrib");
      if (attrib) attrib.classList.remove("maplibregl-compact-show");
      const res = await IB.boundaries.load();
      if (!res) { $("atlas-legend").insertAdjacentHTML("beforeend", `<p class="atl-warn">District boundaries couldn't be loaded; showing records only.</p>`); }
      else {
        // Own copy, so per-feature properties don't leak into the main map's source.
        districtFC = JSON.parse(JSON.stringify(res.districts));
        districtFC.features.forEach((f, i) => { f.id = i; });
        map.addSource("atl-d", { type: "geojson", data: districtFC });
        map.addSource("atl-prov", { type: "geojson", data: res.province });
        map.addLayer({ id: "atl-fill", type: "fill", source: "atl-d", paint: { "fill-color": "rgba(0,0,0,0)" } });
        map.addLayer({ id: "atl-none", type: "fill", source: "atl-d", filter: ["==", ["get", "none"], true], paint: { "fill-pattern": "hatch", "fill-opacity": 0.9 } });
        map.addLayer({ id: "atl-dim", type: "fill", source: "atl-d", filter: ["==", ["get", "dim"], true], paint: { "fill-color": "#0b0d0a", "fill-opacity": 0.55 } });
        map.addLayer({ id: "atl-line", type: "line", source: "atl-d", paint: { "line-color": "rgba(230,225,200,.45)", "line-width": ["case", ["boolean", ["feature-state", "hover"], false], 2, 0.8] } });
        map.addLayer({ id: "atl-sel", type: "line", source: "atl-d", filter: ["==", ["get", "sel"], true], paint: { "line-color": "#f0bd4f", "line-width": 2.6 } });
        map.addLayer({ id: "atl-prov", type: "line", source: "atl-prov", paint: { "line-color": "#d4a23a", "line-width": 1.6 } });
        map.addSource("ref", { type: "raster", tileSize: 256, maxzoom: 16,
          tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"] });
        map.addLayer({ id: "ref", type: "raster", source: "ref", paint: { "raster-opacity": 0.55 } });
        bindMapEvents();
      }
      map.addSource("atl-pts", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      map.addLayer({ id: "atl-pts", type: "circle", source: "atl-pts", paint: {
        "circle-radius": ["get", "r"], "circle-color": ["get", "c"],
        "circle-opacity": ["case", ["get", "dim"], 0.18, 0.88],
        "circle-stroke-color": ["case", ["get", "focus"], "#ffffff", "rgba(10,12,8,.95)"],
        "circle-stroke-width": ["case", ["get", "focus"], 3, 1.6] } });
      map.on("mouseenter", "atl-pts", () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "atl-pts", () => { map.getCanvas().style.cursor = ""; hideTip(); });
      map.on("mousemove", "atl-pts", e => {
        const ev = A.events.find(x => x.id === e.features[0].properties.id);
        if (ev) showTip(e.point, `<b>${util.esc(ev.title)}</b><br>${util.esc(ev.date)} · ${util.esc(data.districtById[ev.district].name)}<br>${util.esc(ev.attribution)}${ev.toll ? `<br>${util.esc(ev.toll)}` : ""}`);
      });
      map.on("click", "atl-pts", e => { e.originalEvent._atlPoint = true; focusEvent(e.features[0].properties.id); });
      update();
    });
  }

  function addHatch() {
    const s = 10, c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    g.strokeStyle = "rgba(230,225,200,0.38)";
    g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, s); g.lineTo(s, 0); g.moveTo(-2, 2); g.lineTo(2, -2); g.moveTo(s - 2, s + 2); g.lineTo(s + 2, s - 2); g.stroke();
    map.addImage("hatch", g.getImageData(0, 0, s, s));
  }

  function setBasemap() {
    if (!map) return;
    const p = IB.imageryById[state.basemap];
    map.removeLayer("base"); map.removeSource("base");
    map.addSource("base", { type: "raster", tiles: p.tiles({}), tileSize: 256, attribution: p.attribution });
    map.addLayer({ id: "base", type: "raster", source: "base", paint: { "raster-saturation": -0.4, "raster-brightness-max": state.basemap === "esri" ? 0.6 : 0.75 } }, map.getLayer("atl-fill") ? "atl-fill" : "atl-pts");
  }

  function bindMapEvents() {
    map.on("mousemove", "atl-fill", e => {
      const f = e.features[0];
      if (hoverPoly !== f.id) {
        if (hoverPoly != null) map.setFeatureState({ source: "atl-d", id: hoverPoly }, { hover: false });
        hoverPoly = f.id;
        map.setFeatureState({ source: "atl-d", id: f.id }, { hover: true });
      }
      if (map.queryRenderedFeatures(e.point, { layers: ["atl-pts"] }).length) return;
      const pid = f.properties.ibDistrictId;
      const kids = data.districts.filter(d => polyOf(d.id) === pid);
      const v = values();
      showTip(e.point, `<b>${util.esc(kids.map(d => d.name).join(" + "))}</b><br>${kids.map(d => `${util.esc(d.name)}: <b>${fmt(v[d.id])}</b>`).join("<br>")}<br><span class="muted">${util.esc(shadeLabel())} · ${util.esc(measureLabel())}</span>${f.properties.none ? `<br><i>No record in this dataset</i>` : ""}`);
    });
    map.on("mouseleave", "atl-fill", () => {
      if (hoverPoly != null) map.setFeatureState({ source: "atl-d", id: hoverPoly }, { hover: false });
      hoverPoly = null; hideTip();
    });
    map.on("click", "atl-fill", e => {
      if (e.originalEvent._atlPoint) return;
      const pid = e.features[0].properties.ibDistrictId;
      if (!pid) return;
      const ids = data.districts.filter(d => polyOf(d.id) === pid).map(d => d.id);
      toggleDistricts(ids, !ids.every(id => state.selected.has(id)));
    });
  }

  function showTip(pt, html) {
    const t = $("atlas-tip");
    t.innerHTML = html; t.hidden = false;
    t.style.transform = `translate(${pt.x + 14}px, ${pt.y + 14}px)`;
  }
  function hideTip() { $("atlas-tip").hidden = true; }

  const fmt = n => (n || 0).toLocaleString("en-GB");
  const shadeLabel = () => state.shade === "all" ? "All recorded incidents" : CATS[state.shade].label;

  function refreshMap() {
    if (!map || !map.getSource("atl-pts")) return;
    const v = values();

    if (districtFC) {
      const pv = {};
      Object.entries(v).forEach(([id, n]) => { const p = polyOf(id); pv[p] = (pv[p] || 0) + n; });
      const max = Math.max(1, ...Object.values(pv));
      const selPolys = new Set([...state.selected].map(polyOf));
      districtFC.features.forEach(f => {
        const id = f.properties.ibDistrictId, val = pv[id] || 0;
        Object.assign(f.properties, {
          v: val, t: Math.sqrt(val / max), none: state.noRecord && !!id && val === 0,
          sel: selPolys.has(id), dim: selPolys.size > 0 && !selPolys.has(id)
        });
      });
      map.getSource("atl-d").setData(districtFC);
      const col = shadeColor();
      map.setPaintProperty("atl-fill", "fill-color",
        ["case", ["<=", ["get", "v"], 0], "rgba(0,0,0,0)", ["interpolate", ["linear"], ["get", "t"], 0, rgba(col, 0.18), 1, rgba(col, 0.85)]]);
      renderLabels(pv);
    }

    // Records at district centre with a golden-angle spiral offset, so stacks stay readable.
    const perDistrict = {};
    const feats = recordsFor(false).filter(e => state.show.has(e.category) && data.districtById[e.district]).map(e => {
      const i = perDistrict[e.district] = (perDistrict[e.district] ?? -1) + 1;
      const [lat, lng] = data.districtById[e.district].hq;
      const ang = i * 2.39996, rad = i ? 0.06 * Math.sqrt(i) : 0;
      return { type: "Feature", properties: {
        id: e.id, c: CATS[e.category].color,
        r: Math.min(15, 4 + Math.sqrt(e.killed || e.disappeared || 0) * 1.4),
        dim: !inSelection(e.district), focus: e.id === state.focus
      }, geometry: { type: "Point", coordinates: [lng + Math.cos(ang) * rad, lat + Math.sin(ang) * rad] } };
    });
    map.getSource("atl-pts").setData({ type: "FeatureCollection", features: feats });
    map.triggerRepaint();
    renderLegend();
  }

  function renderLabels(pv) {
    if (!districtFC) return;
    const seen = new Set();
    districtFC.features.forEach(f => {
      const id = f.properties.ibDistrictId;
      if (!id || seen.has(id)) return;
      seen.add(id);
      if (!labels[id]) {
        const el = document.createElement("div");
        el.className = "atl-label";
        const [lat, lng] = IB.util.geometryCentre(f.geometry);
        labels[id] = { el, m: new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map) };
      }
      const val = pv[id] || 0;
      const names = data.districts.filter(x => polyOf(x.id) === id).map(x => x.name);   // incl. districts split from it
      labels[id].el.innerHTML = `<span>${util.esc(names.join(" · "))}</span><b>${val ? fmt(val) : "–"}</b>`;
      labels[id].el.classList.toggle("is-zero", !val);
      labels[id].el.classList.toggle("is-dim", state.selected.size > 0 && !f.properties.sel);
    });
  }

  function renderLegend() {
    const col = shadeColor();
    $("atlas-legend").innerHTML = `
      <div class="atl-leg-title">${util.esc(shadeLabel())}</div>
      <div class="atl-leg-sub">${util.esc(measureLabel())}${isBody() ? "" : ` · ${[...state.years].sort().join(", ")}`}</div>
      <div class="atl-ramp" style="background:linear-gradient(90deg, ${rgba(col, 0.18)}, ${rgba(col, 0.85)})"></div>
      <div class="atl-leg-row"><span>low</span><span>high</span></div>
      ${state.noRecord ? `<div class="atl-leg-row atl-leg-none"><i class="atl-hatch"></i> ${isBody() ? "Not listed in this report (may be zero or not itemised)" : "No record in this dataset"}</div>` : ""}
      <div class="atl-leg-note">Points sit at the district centre, not the incident site. New districts are shaded inside the district they were split from.</div>`;
  }

  /* ----------------------------------------------------------------- panel */

  function selectionName() {
    if (!state.selected.size) return "All of Balochistan";
    const full = DIVISIONS.filter(div => data.districts.filter(d => d.division === div).every(d => state.selected.has(d.id)));
    const rest = [...state.selected].filter(id => !full.includes(data.districtById[id].division)).map(id => data.districtById[id].name);
    return [...full.map(d => d + " division"), ...rest].join(", ");
  }

  function renderPanel() {
    const recs = recordsFor(true);
    const scopeIds = state.selected.size ? [...state.selected] : data.districts.map(d => d.id);

    const tiles = CAT_IDS.map(id => {
      const rs = recs.filter(e => e.category === id);
      const killed = rs.reduce((s, e) => s + (e.killed || 0), 0);
      const disp = rs.reduce((s, e) => s + (e.disappeared || 0), 0);
      return `<div class="atl-tile" style="--c:${CATS[id].color}">
        <div class="atl-tile__n">${fmt(rs.length)}</div>
        <div class="atl-tile__l">${util.esc(CATS[id].label)}</div>
        <div class="atl-tile__s">${id === "disappearance" ? (disp ? `${fmt(disp)} people in records` : "&nbsp;") : (killed ? `${fmt(killed)} reported deaths` : "&nbsp;")}</div>
      </div>`;
    }).join("");

    // Disappearance counts by body, for the selection; one body per row, never merged.
    // Body reports (disappearances, alleged killings) for the selection: one row per report, never merged.
    const reportRows = cat => [...bodyGroups(cat)].map(([k, rows]) => {
      const inScope = rows.filter(r => scopeIds.includes(r.district));
      return { k, r: rows[0], total: inScope.reduce((s, r) => s + r.value, 0), n: inScope.length, listed: rows.length,
               monthly: isMonthly(rows), sources: [...new Set(rows.flatMap(r => r.sources))] };
    });
    const reportTable = (rows) => `<table class="table atl-table atl-reports"><tbody>${rows.map(b => `
      <tr data-report="${util.esc(b.k)}" class="${"body:" + b.k === state.measure ? "is-on" : ""}" title="${util.esc(b.r.method)}">
        <td><b>${util.esc(b.r.body)}</b> ${util.esc(b.r.period)}<small>${util.esc(b.r.measure)} · ${b.listed} districts listed</small></td>
        <td class="num">${b.n ? fmt(b.total) : `<span class="muted">not listed</span>`}</td>
        <td>${util.cite(b.sources)}</td></tr>`).join("")}</tbody></table>`;
    const reportSection = (cat, title, emptyText) => {
      const rows = reportRows(cat);
      if (!rows.length) return `<section class="atl-psec"><h3>${title}</h3><p class="atl-note">${emptyText}</p></section>`;
      const main = rows.filter(b => !b.monthly), monthly = rows.filter(b => b.monthly);
      return `<section class="atl-psec"><h3>${title}</h3>
        ${main.length ? reportTable(main) : ""}
        ${monthly.length ? `<details class="atl-more"><summary>Monthly reports (${monthly.length})</summary>${reportTable(monthly)}</details>` : ""}
        <p class="atl-note">Each row is one body's report for the selected areas. Bodies count differently; figures are never added together. Many reports itemise only their top districts. Click a row to shade the map by it.</p>
      </section>`;
    };

    // No-record districts for the shading category.
    const v = values();
    const none = scopeIds.filter(id => !v[id]).map(id => data.districtById[id].name);

    // Comparison table (selection or top districts).
    const rowsIds = state.selected.size ? [...state.selected] : data.districts.map(d => d.id);
    const groups = state.groupBy === "division"
      ? DIVISIONS.map(div => ({ name: div, ids: rowsIds.filter(id => data.districtById[id].division === div) })).filter(g => g.ids.length)
      : rowsIds.map(id => ({ name: data.districtById[id].name, ids: [id] }));
    const rowsData = groups.map(g => {
      const rs = recordsFor(false).filter(e => g.ids.includes(e.district));
      const c = Object.fromEntries(CAT_IDS.map(id => [id, rs.filter(e => e.category === id)]));
      return { ...g, c, key: g.ids.reduce((s, id) => s + v[id], 0) };
    }).sort((a, b) => b.key - a.key || a.name.localeCompare(b.name));
    const maxKey = Math.max(1, ...rowsData.map(r => r.key));

    const list = recs.filter(e => state.show.has(e.category)).sort((a, b) => String(b.date).localeCompare(String(a.date)));

    $("atlas-panel").innerHTML = `
      <div class="atl-head">
        <div class="p-eyebrow">Selection</div>
        <h2 class="atl-title">${util.esc(selectionName())}</h2>
        <div class="atl-sub">${[...state.years].sort().join(", ")} · ${recs.length} records</div>
      </div>
      <div class="atl-tiles">${tiles}</div>

      <section class="atl-psec">
        <h3>Compare areas <span class="atl-seg">${["district", "division"].map(g => `<button data-group="${g}" aria-pressed="${state.groupBy === g}">${g}</button>`).join("")}</span></h3>
        <div class="table-wrap"><table class="table atl-table">
          <thead><tr><th>${state.groupBy === "division" ? "Division" : "District"}</th>${CAT_IDS.map(id => `<th title="${util.esc(CATS[id].label)}"><span class="dot" style="background:${CATS[id].color}"></span></th>`).join("")}<th>${util.esc(state.measure.startsWith("body:") ? "Count" : "Shaded")}</th></tr></thead>
          <tbody>${rowsData.map(r => `<tr${r.ids.length === 1 ? ` data-row="${r.ids[0]}"` : ""}>
            <td>${util.esc(r.name)}</td>
            ${CAT_IDS.map(id => { const rs = r.c[id]; const k = rs.reduce((s, e) => s + (e.killed || 0), 0);
              return `<td class="num${rs.length ? "" : " is-zero"}">${rs.length || "–"}${k ? `<small>${fmt(k)}†</small>` : ""}</td>`; }).join("")}
            <td><div class="atl-bar"><i style="width:${(r.key / maxKey) * 100}%;background:${shadeColor()}"></i><span>${fmt(r.key)}</span></div></td>
          </tr>`).join("")}</tbody>
        </table></div>
        <p class="atl-note">Cells: recorded incidents (records in the selected years). † = sum of reported deaths. "–" = no record in this dataset.</p>
      </section>

      ${reportSection("disappearance", "Enforced disappearances: counts by reporting body",
        "No district-level breakdown from a reporting body is in the dataset yet.")}
      ${reportSection("state-alleged", "Alleged state killings: counts by reporting body", "No district-level counts yet.")}

      <section class="atl-psec">
        <h3>${isBody() ? "Not listed in this report" : `No record: ${util.esc(shadeLabel().toLowerCase())}`}</h3>
        <p class="atl-p">${none.length ? `${none.length} of ${scopeIds.length} districts: ${util.esc(none.join(", "))}.` : "Every district in the selection has at least one record."}</p>
        <p class="atl-note">"No record" means none in this dataset, not that nothing happened. Media access in Balochistan is restricted and reporting is uneven, especially in remote districts.</p>
      </section>

      <section class="atl-psec">
        <h3>Records <span class="muted">${list.length}</span> <button class="atl-link" id="atl-csv">Download CSV</button></h3>
        <ol class="atl-records">${list.map(e => recordHtml(e)).join("") || `<li class="atl-note">No records for this selection.</li>`}</ol>
      </section>`;

    if (state.focus) {
      const li = document.querySelector(`[data-rec="${CSS.escape(state.focus)}"]`);
      if (li) li.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function recordHtml(e) {
    const c = CATS[e.category];
    return `<li class="atl-rec${e.id === state.focus ? " is-focus" : ""}" data-rec="${util.esc(e.id)}" style="--c:${c.color}">
      <div class="atl-rec__meta"><span>${util.esc(e.date)}</span><span>${util.esc(data.districtById[e.district].name)}</span><span>${util.esc(c.short)}</span></div>
      <div class="atl-rec__t">${util.esc(e.title)}</div>
      <div class="atl-rec__a">${util.esc(e.attribution)}</div>
      ${e.toll ? `<div class="atl-rec__toll">${util.esc(e.toll)}</div>` : ""}
      ${e.text ? `<p>${util.esc(e.text)}</p>` : ""}
      ${(e.conflicts || []).length ? `<ul class="atl-rec__c">${e.conflicts.map(x => `<li>${util.esc(x)}</li>`).join("")}</ul>` : ""}
      <div class="atl-rec__src">${util.cite(e.sources)}</div>
    </li>`;
  }

  function bindPanel() {
    $("atlas-panel").addEventListener("click", e => {
      const g = e.target.closest("[data-group]");
      if (g) { state.groupBy = g.dataset.group; renderPanel(); return; }
      if (e.target.closest("#atl-csv")) { downloadCsv(); return; }
      if (e.target.closest("a")) return;
      const rep = e.target.closest("[data-report]");
      if (rep) {
        const k = rep.dataset.report, cat = A.aggregates.find(r => `${r.body} · ${r.period} · ${r.measure}` === k).category;
        state.shade = cat; state.measure = "body:" + k;
        renderControls(); update(); return;
      }
      const row = e.target.closest("[data-row]");
      if (row) { const id = row.dataset.row; toggleDistricts([id], !state.selected.has(id)); return; }
      const rec = e.target.closest("[data-rec]");
      if (rec) focusEvent(rec.dataset.rec, true);
    });
  }

  function focusEvent(id, fly) {
    state.focus = state.focus === id && !fly ? null : id;
    refreshMap();
    renderPanel();
    const ev = A.events.find(x => x.id === id);
    if (fly && ev && map) {
      const [lat, lng] = data.districtById[ev.district].hq;
      map.easeTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 6.5), duration: 700 });
    }
  }

  function downloadCsv() {
    const cols = ["id", "date", "district", "division", "category", "actor", "attribution", "title", "killed", "disappeared", "toll", "conflicts", "sources"];
    const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = recordsFor(true).filter(e => state.show.has(e.category)).map(e => cols.map(c =>
      c === "division" ? q(data.districtById[e.district].division)
      : c === "conflicts" ? q((e.conflicts || []).join(" | "))
      : c === "sources" ? q((e.sources || []).map(id => (data.sourceById[id] || {}).url || id).join(" | "))
      : q(e[c])).join(","));
    const blob = new Blob([[cols.join(","), ...rows].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `inside-balochistan-atlas-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ------------------------------------------------------------------ main */

  function update() {
    refreshMap();
    renderPanel();
  }

  function init() {
    if (!$("view-atlas")) return;
    renderControls();
    bindControls();
    bindPanel();
    renderPanel();
    store.on("view:changed", v => { if (v === "atlas") requestAnimationFrame(ensureMap); });
    if (store.state.view === "atlas") ensureMap();
  }

  return { init, state, get map() { return map; }, update };
})();
