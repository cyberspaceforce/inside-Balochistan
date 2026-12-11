/**
 * Mining and mineral sites. ILLUSTRATIVE PROTOTYPE DATASET.
 *
 * Rules for this file:
 *  - Every site carries `confidence` (see confidence.js). Every entry below is "unverified"
 *    until someone checks it against a source and records `lastVerified` (ISO date).
 *  - Coordinates are approximate placements for map display (`coordPrecision: "approximate"`).
 *    They are NOT surveyed locations or licence boundaries.
 *  - Any field set to null renders as "Not publicly available / not yet integrated".
 *    Never fill a null with an estimate.
 *  - `fields` can override confidence per field, e.g. an operator can be company-reported
 *    while the coordinates stay unverified.
 *  - `sources` lists where each claim should be checked. `url` is optional; add it only
 *    once the exact document has been located.
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.sites = [
  {
    id: "reko-diq",
    name: "Reko Diq",
    minerals: ["copper", "gold"],
    district: "chagai",
    coords: [29.13, 62.07],
    coordPrecision: "approximate",
    kind: "Project",
    operator: "Barrick Gold (reported operator)",
    ownership: "Reported joint ownership between Barrick and Pakistani federal and Balochistan government entities. Shareholdings must be confirmed from the latest company disclosures.",
    status: "Development (reported)",
    production: null,
    history: "A large copper–gold porphyry project in the Chagai belt with a long history of exploration, international arbitration and a later restructuring agreement. The timeline needs citing from primary documents.",
    confidence: "unverified",
    lastVerified: null,
    sources: [
      { title: "Barrick Gold: Reko Diq project disclosures", type: "company" },
      { title: "Government of Balochistan / Government of Pakistan agreements and notifications", type: "government" },
      { title: "Geological Survey of Pakistan: Chagai magmatic belt publications", type: "government" }
    ]
  },
  {
    id: "saindak",
    name: "Saindak",
    minerals: ["copper", "gold"],
    district: "chagai",
    coords: [29.27, 61.60],
    coordPrecision: "approximate",
    kind: "Mine",
    operator: "MCC Resources Development Company (reported operator)",
    ownership: "Federal state-owned company with a lease to a Chinese operator, as reported. Terms and current lease status need confirming.",
    status: "Operating (reported)",
    production: null,
    history: "A copper–gold project near the Iran border, developed as a federal project and later run under lease.",
    confidence: "unverified",
    lastVerified: null,
    sources: [
      { title: "Saindak Metals Limited / Ministry of Industries & Production records", type: "government" },
      { title: "Reputable press coverage of lease renewals", type: "independent" }
    ]
  },
  {
    id: "nokkundi-iron",
    name: "Iron ore occurrences near Nokkundi",
    minerals: ["iron"],
    district: "chagai",
    coords: [28.82, 62.75],
    coordPrecision: "approximate",
    kind: "Deposit / occurrence",
    operator: null,
    ownership: null,
    status: null,
    production: null,
    history: "Iron ore occurrences have been reported in western Chagai. Specific deposit names, extents and any licences need sourcing.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Geological Survey of Pakistan: mineral occurrence records (Chagai)", type: "government" }]
  },
  {
    id: "chagai-onyx",
    name: "Chagai onyx & marble area",
    minerals: ["marble"],
    district: "chagai",
    coords: [29.30, 64.70],
    coordPrecision: "approximate",
    kind: "Quarrying area",
    operator: null,
    ownership: null,
    status: null,
    production: null,
    history: "Chagai is widely associated with onyx and marble quarrying. Exact quarry locations need sourcing.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Balochistan Mines & Minerals Development Department: lease records", type: "government" }]
  },
  {
    id: "muslim-bagh",
    name: "Muslim Bagh chromite",
    minerals: ["chromite"],
    district: "killa-saifullah",
    coords: [30.82, 67.72],
    coordPrecision: "approximate",
    kind: "Mining area",
    operator: null,
    ownership: null,
    status: "Small-scale mining (reported)",
    production: null,
    history: "Chromite hosted in the Muslim Bagh ophiolite has been worked for decades, according to geological literature.",
    confidence: "unverified",
    lastVerified: null,
    sources: [
      { title: "Academic literature on the Muslim Bagh ophiolite", type: "independent" },
      { title: "Geological Survey of Pakistan publications", type: "government" }
    ]
  },
  {
    id: "zhob-chromite",
    name: "Zhob valley chromite occurrences",
    minerals: ["chromite"],
    district: "zhob",
    coords: [31.25, 69.20],
    coordPrecision: "approximate",
    kind: "Occurrence",
    operator: null,
    ownership: null,
    status: null,
    production: null,
    history: "Chromite occurrences are reported along the Zhob ophiolite belt. Locations need sourcing.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Geological Survey of Pakistan: Zhob ophiolite studies", type: "government" }]
  },
  {
    id: "sor-range",
    name: "Sor Range coalfield",
    minerals: ["coal"],
    district: "quetta",
    coords: [30.13, 67.15],
    coordPrecision: "approximate",
    kind: "Coalfield",
    operator: "Multiple lease holders (reported)",
    ownership: null,
    status: "Operating (reported)",
    production: null,
    history: "One of several coalfields near Quetta, worked mainly through small underground mines. Mine safety incidents have been reported in the press.",
    confidence: "unverified",
    lastVerified: null,
    sources: [
      { title: "Balochistan Mines & Minerals Development Department", type: "government" },
      { title: "Inspectorate of Mines: accident reports", type: "government" }
    ]
  },
  {
    id: "degari",
    name: "Degari coalfield",
    minerals: ["coal"],
    district: "quetta",
    coords: [29.98, 67.10],
    coordPrecision: "approximate",
    kind: "Coalfield",
    operator: null,
    ownership: null,
    status: null,
    production: null,
    history: "A coalfield in the Quetta region. Details need sourcing.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Geological Survey of Pakistan: coal resource publications", type: "government" }]
  },
  {
    id: "mach",
    name: "Mach coalfield",
    minerals: ["coal"],
    district: "kachhi",
    coords: [29.87, 67.33],
    coordPrecision: "approximate",
    kind: "Coalfield",
    operator: null,
    ownership: null,
    status: "Operating (reported)",
    production: null,
    history: "A coalfield along the Bolan Pass corridor.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Geological Survey of Pakistan: coal resource publications", type: "government" }]
  },
  {
    id: "duki-coal",
    name: "Duki coalfield",
    minerals: ["coal"],
    district: "duki",
    coords: [30.15, 68.57],
    coordPrecision: "approximate",
    kind: "Coalfield",
    operator: null,
    ownership: null,
    status: "Operating (reported)",
    production: null,
    history: "A coalfield in the north-east of the province, worked through small mines.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Balochistan Mines & Minerals Development Department", type: "government" }]
  },
  {
    id: "chamalang",
    name: "Chamalang coalfield",
    minerals: ["coal"],
    district: "kohlu",
    coords: [29.97, 69.33],
    coordPrecision: "approximate",
    kind: "Coalfield",
    operator: null,
    ownership: null,
    status: null,
    production: null,
    history: "A coalfield in the Kohlu/Loralai area. The district assignment and location need confirming.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Geological Survey of Pakistan: coal resource publications", type: "government" }]
  },
  {
    id: "duddar",
    name: "Duddar lead–zinc",
    minerals: ["leadzinc"],
    district: "lasbela",
    coords: [26.08, 66.87],
    coordPrecision: "approximate",
    kind: "Mine",
    operator: null,
    ownership: null,
    status: null,
    production: null,
    history: "A lead–zinc deposit in the Lasbela area, reported in geological and press sources. Operator and status need sourcing.",
    confidence: "unverified",
    lastVerified: null,
    sources: [
      { title: "Geological Survey of Pakistan: Lasbela–Khuzdar lead–zinc belt", type: "government" },
      { title: "Operator disclosures (to be identified)", type: "company" }
    ]
  },
  {
    id: "gunga",
    name: "Gunga barite–lead–zinc",
    minerals: ["barite", "leadzinc"],
    district: "khuzdar",
    coords: [27.95, 66.55],
    coordPrecision: "approximate",
    kind: "Deposit",
    operator: null,
    ownership: null,
    status: null,
    production: null,
    history: "A barite and lead–zinc deposit reported near Khuzdar.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Geological Survey of Pakistan: Khuzdar mineral records", type: "government" }]
  },
  {
    id: "khuzdar-marble",
    name: "Khuzdar marble quarries",
    minerals: ["marble"],
    district: "khuzdar",
    coords: [27.70, 66.70],
    coordPrecision: "approximate",
    kind: "Quarrying area",
    operator: null,
    ownership: null,
    status: null,
    production: null,
    history: "Marble quarrying is reported in Khuzdar district. Specific quarries need sourcing.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Balochistan Mines & Minerals Development Department: lease records", type: "government" }]
  },
  {
    id: "hub-limestone",
    name: "Limestone for cement (Hub area)",
    minerals: ["limestone"],
    district: "hub",
    coords: [25.15, 66.95],
    coordPrecision: "approximate",
    kind: "Quarrying area",
    operator: null,
    ownership: null,
    status: null,
    production: null,
    history: "Cement plants in the Hub/Lasbela area rely on local limestone. Which quarries supply which plants needs sourcing from company and lease records.",
    confidence: "unverified",
    lastVerified: null,
    sources: [{ title: "Cement company annual reports; Mines & Minerals Department lease records", type: "company" }]
  }
];

IB.data.siteById = Object.fromEntries(IB.data.sites.map(s => [s.id, s]));
