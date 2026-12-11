/**
 * Imagery & overlay catalogue for the MapLibre map. Every source here is free and needs no API key.
 *
 * To add a source, add an entry here; nothing else changes.
 *   tiles(opts)  -> array of XYZ tile URL templates. opts carries the selected date/year/release.
 *   time         -> optional { kind: "date" | "year" | "release", ... } selector shown in the UI.
 *
 * Licences (check before public or commercial deployment):
 *   Esri World Imagery / Wayback: Esri terms of use, attribution required.
 *   EOX Sentinel-2 cloudless: 2016 is CC BY 4.0; 2018 onward is CC BY-NC-SA 4.0 (non-commercial).
 *   NASA GIBS: open, attribution requested.
 *   Mapzen/AWS Terrain Tiles: open (multiple sources, see attribution).
 *   Macrostrat: CC BY 4.0.
 */
window.IB = window.IB || {};

(function () {
  const today = new Date();
  const iso = d => d.toISOString().slice(0, 10);
  // Fallback default for GIBS daily products; replaced at runtime by IB.latestGibsDate().
  const weekAgo = iso(new Date(today.getTime() - 14 * 864e5));

  const S2_YEARS = ["2024", "2023", "2022", "2021", "2020", "2019", "2018", "2016"];
  const s2Layer = y => (y === "2016" ? "s2cloudless_3857" : `s2cloudless-${y}_3857`);

  IB.imagery = [
    {
      id: "esri", group: "High resolution", label: "Esri World Imagery (current)",
      tiles: () => ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
      maxzoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics"
    },
    {
      id: "wayback", group: "High resolution", label: "Esri Wayback (historical releases)",
      time: { kind: "release" },   // releases loaded at runtime from Esri's public config
      tiles: o => [`https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/${o.release}/{z}/{y}/{x}`],
      maxzoom: 19, attribution: "Imagery © Esri World Imagery Wayback"
    },
    {
      id: "s2", group: "Sentinel-2 (10 m)", label: "Sentinel-2 cloudless mosaic",
      time: { kind: "year", options: S2_YEARS, default: "2024" },
      tiles: o => [`https://tiles.maps.eox.at/wmts/1.0.0/${s2Layer(o.year)}/default/g/{z}/{y}/{x}.jpg`],
      maxzoom: 15, attribution: "Sentinel-2 cloudless by EOX IT Services GmbH (contains modified Copernicus Sentinel data)"
    },
    {
      id: "hls", group: "NASA GIBS", label: "Landsat 8/9: HLS L30 (30 m, daily)",
      time: { kind: "date", default: weekAgo, min: "2013-04-11" },
      tiles: o => [`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/HLS_L30_Nadir_BRDF_Adjusted_Reflectance/default/${o.date}/GoogleMapsCompatible_Level12/{z}/{y}/{x}.jpg`],
      maxzoom: 12, attribution: "NASA GIBS · Harmonized Landsat Sentinel-2 (HLS)", note: "Swath-based: a single day covers only part of the province."
    },
    {
      id: "modis", group: "NASA GIBS", label: "MODIS Terra true colour (250 m, daily)",
      time: { kind: "date", default: weekAgo, min: "2000-02-24" },
      tiles: o => [`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${o.date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`],
      maxzoom: 9, attribution: "NASA GIBS · MODIS Terra"
    },
    {
      id: "blackmarble", group: "NASA GIBS", label: "VIIRS Black Marble: night lights (2016)",
      tiles: () => ["https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png"],
      maxzoom: 8, attribution: "NASA Earth Observatory · VIIRS Black Marble"
    },
    {
      id: "topo", group: "Cartographic", label: "OpenTopoMap (topographic)",
      tiles: () => ["a", "b", "c"].map(s => `https://${s}.tile.opentopomap.org/{z}/{x}/{y}.png`),
      maxzoom: 17, attribution: "© OpenStreetMap contributors, SRTM · OpenTopoMap (CC-BY-SA)"
    },
    {
      // CARTO's basemaps now answer keyless/file:// requests with an "API key required" tile.
      id: "dark", group: "Cartographic", label: "Dark tactical (Esri Dark Gray)",
      tiles: () => ["https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"],
      maxzoom: 16, attribution: "Esri, HERE, Garmin, © OpenStreetMap contributors"
    }
  ];

  IB.imageryById = Object.fromEntries(IB.imagery.map(p => [p.id, p]));

  /**
   * GIBS publishes daily layers with a lag of a week or more, and the newest day is often
   * only partly processed. Walk back from yesterday, fetching one tile over Quetta, and
   * return the first date whose tile exists and isn't a near-empty placeholder.
   */
  const latestCache = {};
  IB.latestGibsDate = function (id, maxBack = 30) {
    if (latestCache[id]) return latestCache[id];
    const p = IB.imageryById[id];
    latestCache[id] = (async () => {
      for (let i = 1; i <= maxBack; i++) {
        const d = iso(new Date(today.getTime() - i * 864e5));
        const url = p.tiles({ date: d })[0].replace("{z}", 5).replace("{y}", 13).replace("{x}", 22);
        try {
          const r = await fetch(url);
          if (r.ok && (await r.blob()).size > 4000) return d;
        } catch (e) { return null; }   // offline: keep the static default
      }
      return null;
    })();
    return latestCache[id];
  };

  /** Raster overlays drawn above the imagery, with adjustable opacity. */
  IB.rasterOverlays = [
    {
      id: "labels", label: "Place names & borders (Esri)", visible: true, opacity: 0.9,
      tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"],
      maxzoom: 19, attribution: "Labels © Esri"
    },
    {
      id: "geology", label: "Geology (Macrostrat)", visible: false, opacity: 0.55,
      tiles: ["https://tiles.macrostrat.org/carto/{z}/{x}/{y}.png"],
      maxzoom: 16, attribution: "Geology © Macrostrat (CC BY 4.0)"
    },
    {
      id: "nightlights", label: "Night lights (VIIRS 2016)", visible: false, opacity: 0.8,
      tiles: ["https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png"],
      maxzoom: 8, attribution: "NASA VIIRS Black Marble"
    }
  ];

  /** Elevation: Mapzen Terrarium tiles hosted on AWS Open Data (no key). */
  IB.dem = {
    tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
    encoding: "terrarium",
    maxzoom: 14,
    attribution: "Elevation: Mapzen Terrain Tiles (SRTM, GMTED, ETOPO1 et al.) via AWS Open Data"
  };

  /** Esri Wayback releases, loaded once from Esri's public config file. Newest first. */
  IB.loadWaybackReleases = async function () {
    if (IB._wayback) return IB._wayback;
    const res = await fetch("https://s3-us-west-2.amazonaws.com/config.maptiles.arcgis.com/waybackconfig.json");
    const cfg = await res.json();
    IB._wayback = Object.entries(cfg)
      .map(([id, v]) => ({ id, date: (v.itemTitle.match(/(\d{4}-\d{2}-\d{2})/) || [])[1] }))
      .filter(r => r.date)
      .sort((a, b) => b.date.localeCompare(a.date));
    return IB._wayback;
  };
})();
