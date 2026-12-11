window.IB = window.IB || {};

IB.util = {
  /** Escape text for safe insertion into HTML strings. */
  esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  },

  /** Normalise names for matching across datasets ("Qilla Abdullah" vs "Killa Abdullah"). */
  norm(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/\b(district|agency)\b/g, "")
      .replace(/[^a-z0-9]/g, "");
  },

  formatCoords([lat, lng], digits = 2) {
    const ns = lat >= 0 ? "N" : "S";
    const ew = lng >= 0 ? "E" : "W";
    return `${Math.abs(lat).toFixed(digits)}° ${ns}, ${Math.abs(lng).toFixed(digits)}° ${ew}`;
  },

  confidenceBadge(id) {
    const c = IB.data.confidenceById[id] || IB.data.confidenceById.unavailable;
    return `<span class="badge" style="color:${c.color}" title="${IB.util.esc(c.description)}">${IB.util.esc(c.label)}</span>`;
  },

  mineralDot(id) {
    const m = IB.data.mineralById[id];
    return `<span class="dot" style="background:${m ? m.color : "#888"}"></span>`;
  },

  /** Render bibliography ids as a linked source list. */
  sourceList(ids) {
    const items = (ids || []).map(id => IB.data.sourceById[id]).filter(Boolean);
    if (!items.length) return `<p class="p-text">No sources recorded.</p>`;
    return `<ul class="src-list">${items.map(s => `
      <li><a href="${IB.util.esc(s.url)}" target="_blank" rel="noopener noreferrer">${IB.util.esc(s.title)}</a>
        <small>${IB.util.esc(s.kind)} · accessed ${IB.util.esc(s.accessed)}</small></li>`).join("")}</ul>`;
  },

  /** Inline superscript-style citation links, e.g. [1][2]. */
  cite(ids) {
    return (ids || []).map(id => {
      const s = IB.data.sourceById[id];
      return s ? `<a class="cite" href="${IB.util.esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${IB.util.esc(s.title)}">${IB.util.esc(s.kind === "Encyclopedia (tertiary)" ? "wiki" : s.kind.split(" ")[0].toLowerCase())}</a>` : "";
    }).join("");
  },

  actorChip(id, role) {
    const a = IB.data.actorById[id];
    if (!a) return "";
    const t = IB.data.actorTypes[a.type];
    return `<button class="actor-chip" data-select="actor:${a.id}" title="${IB.util.esc(t.label)}"><span class="dot" style="background:${t.color}"></span>${IB.util.esc(a.name)}${role ? `<span class="muted">${IB.util.esc(role)}</span>` : ""}</button>`;
  },

  sitesInDistrict(districtId) {
    return IB.data.sites.filter(s => s.district === districtId);
  },

  countBy(items, keyFn) {
    const out = new Map();
    items.forEach(item => {
      [].concat(keyFn(item)).forEach(k => out.set(k, (out.get(k) || 0) + 1));
    });
    return out;
  },

  /** Ray-casting point-in-polygon for GeoJSON Polygon / MultiPolygon ([lng, lat] order). */
  pointInGeometry(lng, lat, geometry) {
    if (!geometry) return false;
    const inRing = ring => {
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if ((yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    const inPoly = rings => inRing(rings[0]) && !rings.slice(1).some(inRing);
    if (geometry.type === "Polygon") return inPoly(geometry.coordinates);
    if (geometry.type === "MultiPolygon") return geometry.coordinates.some(inPoly);
    return false;
  },

  /** Cheap representative point: centre of the bounding box of the largest ring. */
  geometryCentre(geometry) {
    const polys = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
    let best = null;
    polys.forEach(p => { if (!best || p[0].length > best.length) best = p[0]; });
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    best.forEach(([x, y]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
    return [(minY + maxY) / 2, (minX + maxX) / 2];
  }
};
