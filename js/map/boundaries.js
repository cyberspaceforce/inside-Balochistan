/**
 * Administrative boundaries, loaded at runtime from geoBoundaries (open data, CC BY 4.0):
 *   https://www.geoboundaries.org
 *
 * - ADM1 gives the Balochistan province outline.
 * - ADM2 gives district polygons. They are filtered to those whose centre falls inside the
 *   province and matched to local district records by normalised name and aliases.
 *
 * geoBoundaries' district edition may predate recently created districts (e.g. Hub, Chaman,
 * Usta Muhammad, Surab). Those districts keep their HQ marker but have no polygon until a
 * newer boundary file is supplied.
 *
 * To use a local file instead, call IB.boundaries.loadFrom({ province, districts }) with
 * GeoJSON FeatureCollections.
 */
window.IB = window.IB || {};

IB.boundaries = (function () {
  const API = "https://www.geoboundaries.org/api/current/gbOpen/PAK/";

  async function fetchJson(url, attempts = 3) {
    for (let i = 1; ; i++) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
        return await res.json();
      } catch (err) {
        if (i >= attempts) throw err;
        await new Promise(r => setTimeout(r, 800 * i));   // brief backoff, then retry
      }
    }
  }

  async function fetchLevel(level) {
    const meta = await fetchJson(API + level + "/");
    const url = meta.simplifiedGeometryGeoJSON || meta.gjDownloadURL;
    return fetchJson(url);
  }

  function matchDistrict(featureName) {
    const key = IB.util.norm(featureName);
    return IB.data.districts.find(d =>
      IB.util.norm(d.name) === key || d.aliases.some(a => IB.util.norm(a) === key)
    ) || null;
  }

  function process(provinceFc, districtFc) {
    const province = provinceFc.features.find(f => /baloch|baluch/i.test(f.properties.shapeName || ""));
    if (!province) throw new Error("Balochistan not found in ADM1 data");

    const districts = districtFc.features
      .filter(f => {
        const [lat, lng] = IB.util.geometryCentre(f.geometry);
        return IB.util.pointInGeometry(lng, lat, province.geometry);
      })
      .map(f => {
        const match = matchDistrict(f.properties.shapeName);
        f.properties.ibDistrictId = match ? match.id : null;
        return f;
      });

    return { province, districts: { type: "FeatureCollection", features: districts } };
  }

  // Cached: the main map and the Atlas share one download.
  let cached = null;
  function load() { return cached || (cached = loadOnce()); }

  async function loadOnce() {
    IB.store.emit("boundaries:status", { state: "loading", message: "Loading boundaries from geoBoundaries…" });
    try {
      const [adm1, adm2] = await Promise.all([fetchLevel("ADM1"), fetchLevel("ADM2")]);
      const result = process(adm1, adm2);
      const matched = result.districts.features.filter(f => f.properties.ibDistrictId).length;
      IB.store.emit("boundaries:status", {
        state: "ready",
        message: `Boundaries: geoBoundaries (CC BY 4.0). ${result.districts.features.length} district polygons, ${matched} matched to local records.`
      });
      return result;
    } catch (err) {
      console.warn("[IB] boundary load failed", err);
      IB.store.emit("boundaries:status", {
        state: "failed",
        message: "District boundaries couldn't be loaded (offline or source unavailable). Showing district HQ markers only."
      });
      return null;
    }
  }

  function loadFrom({ province, districts }) {
    return process(province, districts);
  }

  return { load, loadFrom };
})();
