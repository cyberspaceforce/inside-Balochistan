/**
 * Conflict & rights atlas: configuration. Events live in atlasEvents.js.
 *
 * Rules carried over from conflict.js:
 *  - Every record says who makes the claim ("claimed by BLA", "alleged by HRCP", "ISPR says").
 *  - Records are placed at DISTRICT level only. Point positions on the map are the district
 *    centre with a small offset so stacked records stay visible; they are not incident sites.
 *  - Death figures are the reported figure used for counting, with the full "who says what"
 *    in `toll`. Totals are sums of reported figures within one category, never across bodies.
 *  - Body counts (disappearances, alleged killings) are never merged across bodies, periods or
 *    measures; the UI shows one report at a time.
 *  - "No record" means no record in THIS dataset. Media access in Balochistan is restricted,
 *    so absence of a record is not evidence that nothing happened.
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.atlas = {
  reviewed: "2026-12-11",
  period: { from: "2023-01", to: "2026-12" },
  years: ["2023", "2024", "2025", "2026"],

  categories: {
    "armed-group":     { label: "Armed-group attacks",            short: "Armed groups",     color: "#4fc3d9", note: "Claimed by, or officially attributed to, armed groups (BLA, BLF and others)." },
    "state-alleged":   { label: "Killings alleged against state forces", short: "State (alleged)", color: "#e05a4f", note: "Extrajudicial or custodial killings and protest deaths alleged by rights bodies, families or the press." },
    "state-operation": { label: "State operations (acknowledged)", short: "State operations", color: "#e8a33d", note: "Operations announced by ISPR, CTD or officials, with the deaths they report. Some are disputed." },
    "disappearance":   { label: "Enforced disappearances",        short: "Disappearances",   color: "#b48cf0", note: "Documented cases. District counts come from one reporting body at a time." }
  },

  /**
   * geoBoundaries' 2019 district edition predates these districts. For shading they are counted
   * inside the polygon they were carved from; the panel still lists them under their own name.
   */
  parentDistrict: {
    hub: "lasbela", chaman: "killa-abdullah", duki: "loralai", sherani: "zhob", washuk: "kharan",
    harnai: "sibi", lehri: "sibi", sohbatpur: "jaffarabad", surab: "kalat", "usta-muhammad": "jaffarabad"
  },

  events: [],
  /**
   * District counts published by one body for one period and one measure, e.g.
   * { category: "disappearance", body: "HRCB", period: "2025 (Jan-Dec)", measure: "...", district, value }.
   * A district missing from a report is "not listed" (the report may only itemise top districts), not zero.
   */
  aggregates: []
};
