/**
 * Documented military and security installations.
 *
 * SCOPE POLICY (enforced in the UI as well):
 *  - Only fixed, officially acknowledged or widely documented installations, and historical sites.
 *  - Positions are deliberately coarse: town level (`precision: "town"`) or district/range level
 *    (`precision: "district"`), and rounded to 0.1° when displayed. No base perimeters or
 *    facility-level coordinates.
 *  - This layer does NOT track operations, deployments, checkpoints or troop movements, and
 *    must not be extended to do so. Balochistan has an active armed conflict, so that
 *    information could put people at risk.
 *
 * status: active | historical
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.installationTypes = {
  garrison:  { label: "Garrison / cantonment", glyph: "G" },
  airbase:   { label: "Air base / air station", glyph: "A" },
  naval:     { label: "Naval base / station",  glyph: "N" },
  testsite:  { label: "Weapons test site (historical)", glyph: "T" },
  foreign:   { label: "Foreign-use facility (historical)", glyph: "F" }
};

IB.data.installations = [
  {
    id: "quetta-cantt", name: "Quetta Cantonment", type: "garrison", branch: "pak-army", status: "active",
    district: "quetta", coords: [30.2, 67.0], precision: "town",
    summary: "Major army cantonment. Home to the Command and Staff College, established at Quetta in 1907.",
    researchNote: "Context for the province's civil–military geography. The cantonment is a public institution and the staff college is widely documented.",
    confidence: "independent", sources: ["wiki-cscq"]
  },
  {
    id: "samungli", name: "PAF Base Samungli", type: "airbase", branch: "paf", status: "active",
    district: "quetta", coords: [30.3, 66.9], precision: "town",
    summary: "PAF airbase near Quetta under Southern Air Command. Upgraded from satellite to main operating base on 31 March 1978. Sources disagree on which aircraft are based there now.",
    confidence: "independent", sources: ["wiki-samungli", "wiki-paf-bases"]
  },
  {
    id: "ormara", name: "Jinnah Naval Base, Ormara", type: "naval", branch: "pak-navy", status: "active",
    district: "gwadar", coords: [25.3, 64.6], precision: "town",
    summary: "Described as Pakistan's second-largest naval base. A 2014 report said the navy planned to shift focus, including submarines, there from Karachi. Establishment dates differ between sources (first ship berthed 1998; listed as established 2000).",
    researchNote: "Ormara lies on the Makran coast. Check its district against the current boundary edition.",
    confidence: "independent", sources: ["wiki-navy-bases", "dawn-ormara", "et-ormara-2014"]
  },
  {
    id: "gwadar-navy", name: "Gwadar naval stations (PNS Akram, PNS Ahsan)", type: "naval", branch: "pak-navy", status: "active",
    district: "gwadar", coords: [25.1, 62.3], precision: "town",
    summary: "Listed as a surveillance station (PNS Akram, 1983) and a naval air station (PNS Ahsan, 1991). Reporting describes the navy presence at Gwadar as small and focused on port security.",
    researchNote: "Relevant to research on the security of Gwadar port and CPEC.",
    confidence: "independent", sources: ["wiki-navy-bases"]
  },
  {
    id: "pasni", name: "Pasni (PNS Makran naval air station; PAF Pasni)", type: "airbase", branch: "pak-navy", status: "active",
    district: "gwadar", coords: [25.3, 63.5], precision: "town",
    summary: "PNS Makran is listed as a naval air station established in 1988. PAF Pasni is listed as a forward operating base.",
    confidence: "independent", sources: ["wiki-navy-bases", "wiki-paf-bases"]
  },
  {
    id: "turbat-navy", name: "PNS Siddiq, Turbat", type: "airbase", branch: "pak-navy", status: "active",
    district: "kech", coords: [26.0, 63.1], precision: "town",
    summary: "Listed as a newer naval air station covering air surveillance of the sea approaches to Gwadar and Ormara.",
    confidence: "independent", sources: ["wiki-navy-bases"]
  },
  {
    id: "shamsi", name: "Shamsi airfield", type: "foreign", branch: "us-gov", status: "historical",
    district: "washuk", coords: [27.8, 65.0], precision: "district",
    summary: "Used by US personnel for drone support. Drone operations reportedly stopped in April 2011, and the US vacated the airfield on 11 December 2011 after Pakistan's ultimatum following the NATO strike that killed 24 Pakistani soldiers.",
    researchNote: "Sources disagree on whether armed strikes were launched from here or only maintenance and refuelling took place.",
    confidence: "independent", sources: ["dawn-shamsi-2011", "aj-shamsi-2011"]
  },
  {
    id: "ras-koh", name: "Ras Koh Hills: Chagai-I test site", type: "testsite", branch: null, status: "historical",
    district: "chagai", coords: [28.8, 65.0], precision: "district",
    summary: "Site of Pakistan's underground nuclear tests of 28 May 1998, a response to India's Pokhran-II. Sources disagree on the device count and yields, and place the range on the Chagai–Kharan border.",
    researchNote: "Research topics include the environmental and community impact of the tests and the 'Chagai' symbolism in national politics.",
    confidence: "independent", sources: ["wiki-chagai1", "fas-raskoh"]
  },
  {
    id: "kharan-test", name: "Kharan Desert: Chagai-II test site", type: "testsite", branch: null, status: "historical",
    district: "kharan", coords: [28.0, 64.6], precision: "district",
    summary: "Site of the 30 May 1998 test (Chagai-II).",
    confidence: "independent", sources: ["wiki-chagai2"]
  }
];

IB.data.installationById = Object.fromEntries(IB.data.installations.map(i => [i.id, i]));
