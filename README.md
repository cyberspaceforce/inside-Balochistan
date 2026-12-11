# Inside Balochistan

An interactive geospatial discovery prototype for exploring Balochistan's geography, districts and documented mineral resources. Every record is labelled with how well it is sourced.

> **Prototype data notice:** the site records in `js/data/sites.js` are illustrative and **unverified**. Their coordinates are approximate placements, not surveyed locations. No production, royalty or investment figures are shown. Verify every record against a primary source before any public use.

## Run it

No build step and no server are needed. Open `index.html` in a modern browser.
It needs an internet connection for map tiles, MapLibre GL JS / mgrs / Chart.js (CDN) and the live boundary data. It needs a browser with WebGL. No API keys are used anywhere.

If you'd rather serve it:

```bash
npx serve .          # or: python -m http.server
```

## What's in the prototype

| Feature | Where |
|---|---|
| Imagery catalogue: Esri, Wayback, Sentinel-2, NASA GIBS, topo, dark | `js/map/providers.js` |
| GEOINT tools: 3D terrain, measuring, rings, elevation profile, swipe compare, PNG export, coordinate HUD | `js/map/geoint.js` |
| Province outline + 27 district polygons (geoBoundaries, loaded live) | `js/map/boundaries.js` |
| Mineral site markers (colour by mineral; dashed ring = unverified) | `js/map/mapView.js` (MapLibre GL) |
| Info panel for sites and districts (bottom sheet on mobile) | `js/ui/panel.js` |
| Search: districts, towns, sites, minerals (keyboard: `/`, ↑ ↓, Enter) | `js/ui/search.js` |
| Layer toggles, mineral filters, confidence legend | `js/ui/controls.js` |
| District explorer grid with filters | `js/ui/districts.js` |
| Resource dashboard (Chart.js); counts records only | `js/ui/dashboard.js` |
| Data & Sources page (methodology) | `js/ui/about.js` |

## Research module

The **Research** tab (`js/ui/research.js`) is a sourced dossier on extraction, ownership and power:

- **Actors** (`js/data/actors.js`): companies, SOEs, governments, armed forces, military-run commercial bodies (FWO) and civil-military bodies (SIFC), linked to the sites and installations they appear in.
- **Ownership & terms** (`js/data/siteResearch.js`): operators, reported stakes or profit shares, and the points where sources disagree. This layer is merged over the base site records, so researched and placeholder fields stay distinguishable.
- **Military footprint** (`js/data/installations.js`): documented installations plus the military's role in the extraction economy.
- **Timeline** (`js/data/timeline.js`) and **Contested questions** (`js/data/debates.js`): positions are attributed to whoever holds them, with open questions listed.
- **Research agenda**: generated automatically from the open questions, the disagreements between sources and the unresearched records.
- **Bibliography** (`js/data/sources.js`): every source with its type and access date. All other data references sources by id.

### Military layer: scope policy

The layer covers fixed installations that are officially acknowledged or widely documented, plus historical sites, placed at **town or district level** only (rounded to 0.1°, with a capped zoom). It **does not and must not** track operations, deployments, checkpoints or troop movements. Balochistan has an active armed conflict, and that information could put people at risk.

## Conflict & rights layer

`js/data/conflict.js` adds the core research question: what security forces are doing in Balochistan, and how the state's counter-terrorism account compares with the documented human-rights record.

- **Disappearance counts:** official bodies (police, COIED) and advocacy bodies (HRCB, Paank) are shown side by side with their methods, and never summed.
- **Incident register:** each incident is attributed as *state forces (alleged)*, *armed group (claimed)* or *state action (acknowledged)*. Violence by all sides is recorded with the same sourcing. Incidents are placed at district level only.
- **Contested question:** "Counter-terrorism, or repression of a political movement?" sets the state, independent rights bodies, the Baloch rights movement and the armed groups' own claims side by side.
- **New actors:** FC, ISPR, BLA, BLF, BYC, HRCP, COIED and UN Special Procedures.

Attribution records who is said to be responsible and on what basis. It is not a finding of guilt.

## GEOINT map

The map runs on MapLibre GL JS 4.7, which gives WebGL rendering, 3D terrain and vector boundaries with hover and selection states. Every data source is free and keyless.

**Imagery** (rail → Imagery; Compare puts any two side by side)

| Source | Resolution / time | Licence |
|---|---|---|
| Esri World Imagery | sub-metre to 1 m, current | Esri terms; attribution required |
| Esri World Imagery Wayback | 199 archived releases, 2014 onward (release date, not capture date) | Esri terms |
| Sentinel-2 cloudless (EOX) | 10 m annual mosaics, 2016 and 2018–2024 | 2016: CC BY 4.0. 2018 onward: **CC BY-NC-SA 4.0 (non-commercial)** |
| NASA GIBS MODIS Terra | 250 m, daily from 2000 | NASA open data |
| NASA GIBS HLS L30 (Landsat 8/9) | 30 m, daily swaths from 2013 | NASA open data |
| NASA GIBS VIIRS Black Marble | night lights, 2016 | NASA open data |
| OpenTopoMap / Esri Dark Gray Canvas | cartographic | CC-BY-SA / Esri terms |

GIBS daily products run a week or more behind real time. The date picker probes for the latest processed day and opens there.

**Overlays:** Esri place names and borders, Macrostrat geology (CC BY 4.0), VIIRS night lights, hillshade and a 1° grid. 3D terrain and the elevation profile use AWS Terrain Tiles (Terrarium; SRTM-derived).

**Tools and shortcuts** (active on the Map view)

| Key | Action |
|---|---|
| `T` | 3D terrain on/off (right-drag or Ctrl-drag to tilt) |
| `D` / `A` / `R` | Distance (with bearing and elevation profile), area and perimeter, 10/25/50/100 km rings |
| `Enter` / `Esc` | Finish / clear a measurement (Esc also closes Compare) |
| `C` | Swipe-compare the current imagery against a second source |
| `X` | Export the current view as an annotated PNG (sources, UTC time, centre MGRS) |
| `N` / `0` | Reset north / frame the province |
| `G` / `H` / `M` | Grid / hillshade / heatmap |

The bottom HUD shows cursor latitude/longitude, MGRS, DMS, terrain elevation, zoom, heading, tilt, UTC time and the active source. Click the MGRS cell to copy it.

Scope stays as before. The tools work on public imagery and documented records only. Installation markers stay coarse (rounded to 0.1°, zoom capped). Nothing tracks operations, deployments or movements.

## Conflict & rights atlas (`#atlas`)

A second map for district-level research questions such as "where have armed-group attacks been recorded, and where not?", "where are killings alleged against state forces?" and "which districts do disappearance reports list?".

- **Shade by** armed-group attacks (claimed or attributed: BLA, BLF, TTP, IS-K, unclaimed), killings alleged against state forces, acknowledged state operations (ISPR/CTD), enforced disappearances, or all of them. **Measure** by incidents, reported deaths, or one reporting body's district counts (HRCB, Paank, BASC).
- **Hatching** marks districts with no record in this dataset, or districts a report doesn't list. Neither means "nothing happened".
- **Pick areas** by division chips, the district checklist or map clicks, then compare them by district or division. The panel lists every record with its attribution, the toll as reported, conflicting accounts and sources. CSV export is included.
- **Rules:** records sit at district level only, and points sit at the district centre. Body counts are never summed across bodies, periods or measures. New districts missing from the 2019 boundary file are shaded inside their parent district.

Data files:
- `js/data/atlas.js`: categories and parent-district mapping.
- `js/data/atlasEvents.js`: hand-checked seed records.
- `js/data/atlasResearch.js`: generated from desk-research JSON by a validation step. The step checks districts, categories, dates (2023 onward) and that every source is cited, and it drops duplicates of seed records. Regenerate it; don't hand-edit large blocks.

Known gaps (Dec 2026 review):
- About half of the state-alleged records rest on HRCB reports alone.
- Several ISPR operation dates come from news snippets.
- HRCB's 2024 district table was only available as an image.
- Paank figures come via press coverage of its monthly reports.

## Theme

`css/theme-military.css` is loaded last and restyles the app as an open-source field dossier: olive drab and signal amber, stencil and condensed headings, mono labels, a grid background and HUD corner frames. Remove the file to go back to the neutral theme.

## Architecture

```
index.html            page shell and views
css/
  tokens.css          design tokens (colours, type, spacing)
  layout.css          app frame, rail, panel, responsive rules
  components.css      buttons, chips, badges, markers, cards, tables
js/
  data/               datasets, kept separate from app logic
    confidence.js     source-confidence scale
    minerals.js       mineral categories and colours
    districts.js      districts, divisions, approximate HQ coordinates
    sites.js          mining and mineral site records (base, partly illustrative)
    siteResearch.js   researched fields merged over sites (operators, stakes, conflicts)
    sources.js        bibliography (every claim references these ids)
    actors.js         companies, state, military and civil-military actors
    installations.js  documented military installations (coarse positions)
    timeline.js       dated, sourced events
    debates.js        contested questions with attributed positions
    facts.js          province-level headline facts
  core/
    store.js          app state + event bus (modules talk only through events)
    util.js           escaping, name normalisation, geometry helpers
  map/                imagery catalogue, boundaries, MapLibre view, GEOINT tools
  ui/                 panel, search, controls, districts, dashboard, about, router
  app.js              entry point
```

- The data files are plain `<script>` files that set `IB.data.*`, so the app runs from `file://`. When a backend arrives, swap them for `fetch()` calls that return the same shapes.
- To add or change an imagery source, edit only `js/map/providers.js`.
- Modules communicate only through `IB.store` events (`select`, `filters:changed`, `basemap:changed` and so on). Any UI piece can be replaced without touching the map.

## Data standards

Each site record has these fields:

- `confidence`: one of `verified`, `government`, `company`, `independent`, `unverified`, `unavailable`.
- `lastVerified`: an ISO date, set only once someone has checked the record.
- `sources`: each with a `title`, a source `type` and, once the exact document is found, a `url`.
- Any `null` field renders as *"Not publicly available / not yet integrated"*. Never replace a null with an estimate.

### Known gaps

- District population and area are empty. They will come from the PBS 2023 census district tables.
- geoBoundaries' district edition (2019) predates newer districts: Hub, Chaman, Duki, Sherani, Washuk, Harnai, Lehri, Sohbatpur, Surab and Usta Muhammad. These show an HQ marker but no polygon.
- Divisions in `districts.js` follow recent arrangements and should be confirmed.

## Next steps

1. Replace the illustrative site records with sourced records, starting from GSP publications and Mines & Minerals Department lease data.
2. Integrate the PBS 2023 census district tables.
3. Add a newer district boundary file covering the recent splits.
4. Add a backend/API when the dataset outgrows static files.

## Visit tracking (Supabase + Vercel)

Each browser session records one visit through `api/track.js`, a Vercel function. The function adds the visitor's country, region and city from Vercel's geo headers and writes the visit to Supabase. The total is shown in the top bar. Raw IPs are never stored, only a salted hash.

Setup:

1. In Supabase, open **SQL Editor**, paste `supabase/schema.sql` and run it.
2. In Vercel, open **Project → Settings → Environment Variables** and add:
   - `SUPABASE_URL`: the Supabase project URL (`https://<ref>.supabase.co`)
   - `SUPABASE_SECRET_KEY`: the Supabase secret key (`sb_secret_…`, or the legacy `service_role` key). Server-only; never put it in front-end code.
   - `IP_HASH_SALT` (optional): any random string
3. Redeploy.

The counter stays hidden when the API isn't available (opening the file locally, or `npx serve`). To test locally, use `vercel dev`.
