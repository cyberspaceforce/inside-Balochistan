/**
 * Districts of Balochistan.
 *
 * - `hq` coordinates are APPROXIMATE positions of the district headquarters town,
 *   used for labels and fly-to only. They are not boundaries.
 * - Divisions follow recent administrative arrangements but change often; verify against
 *   the Government of Balochistan before publication.
 * - `population` stays null until figures are integrated from Pakistan Bureau of
 *   Statistics (PBS) 2023 census district tables. Do not fill it from memory.
 * - `aliases` help match names in external boundary datasets (spellings vary).
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.districts = [
  // Quetta Division
  { id: "quetta",          name: "Quetta",          division: "Quetta",    hqName: "Quetta",            hq: [30.18, 67.00], population: null, aliases: [] , summary: "Provincial capital, set in a valley ringed by mountains in the north of the province." },
  { id: "pishin",          name: "Pishin",          division: "Quetta",    hqName: "Pishin",            hq: [30.58, 67.00], population: null, aliases: [] },
  { id: "killa-abdullah",  name: "Killa Abdullah",  division: "Quetta",    hqName: "Killa Abdullah",    hq: [30.73, 66.66], population: null, aliases: ["Qilla Abdullah", "Kila Abdullah"] },
  { id: "chaman",          name: "Chaman",          division: "Quetta",    hqName: "Chaman",            hq: [30.92, 66.45], population: null, aliases: [] , summary: "Border district on the main crossing towards Kandahar." },

  // Zhob Division
  { id: "zhob",            name: "Zhob",            division: "Zhob",      hqName: "Zhob",              hq: [31.34, 69.45], population: null, aliases: [] },
  { id: "killa-saifullah", name: "Killa Saifullah", division: "Zhob",      hqName: "Killa Saifullah",   hq: [30.70, 68.36], population: null, aliases: ["Qilla Saifullah", "Kila Saifullah"] },
  { id: "sherani",         name: "Sherani",         division: "Zhob",      hqName: "Sherani",           hq: [31.55, 69.80], population: null, aliases: [] },

  // Loralai Division
  { id: "loralai",         name: "Loralai",         division: "Loralai",   hqName: "Loralai",           hq: [30.37, 68.60], population: null, aliases: [] },
  { id: "duki",            name: "Duki",            division: "Loralai",   hqName: "Duki",              hq: [30.15, 68.57], population: null, aliases: [] },
  { id: "barkhan",         name: "Barkhan",         division: "Loralai",   hqName: "Barkhan",           hq: [29.90, 69.53], population: null, aliases: [] },
  { id: "musakhel",        name: "Musakhel",        division: "Loralai",   hqName: "Musakhel",          hq: [30.86, 69.82], population: null, aliases: ["Musa Khel"] },

  // Sibi Division
  { id: "sibi",            name: "Sibi",            division: "Sibi",      hqName: "Sibi",              hq: [29.54, 67.88], population: null, aliases: [] },
  { id: "ziarat",          name: "Ziarat",          division: "Sibi",      hqName: "Ziarat",            hq: [30.38, 67.73], population: null, aliases: [] , summary: "Highland district known for its old-growth juniper forest." },
  { id: "harnai",          name: "Harnai",          division: "Sibi",      hqName: "Harnai",            hq: [30.10, 67.94], population: null, aliases: [] },
  { id: "kohlu",           name: "Kohlu",           division: "Sibi",      hqName: "Kohlu",             hq: [29.90, 69.25], population: null, aliases: [] },
  { id: "dera-bugti",      name: "Dera Bugti",      division: "Sibi",      hqName: "Dera Bugti",        hq: [29.03, 69.15], population: null, aliases: [] , summary: "Home to the Sui gas field area." },
  { id: "lehri",           name: "Lehri",           division: "Sibi",      hqName: "Lehri",             hq: [29.17, 68.21], population: null, aliases: [] },

  // Naseerabad Division
  { id: "nasirabad",       name: "Nasirabad",       division: "Naseerabad", hqName: "Dera Murad Jamali", hq: [28.55, 68.22], population: null, aliases: ["Naseerabad"] },
  { id: "jaffarabad",      name: "Jaffarabad",      division: "Naseerabad", hqName: "Dera Allahyar",    hq: [28.37, 68.35], population: null, aliases: ["Jafarabad"] },
  { id: "jhal-magsi",      name: "Jhal Magsi",      division: "Naseerabad", hqName: "Gandava",          hq: [28.61, 67.49], population: null, aliases: [] },
  { id: "kachhi",          name: "Kachhi",          division: "Naseerabad", hqName: "Dhadar",           hq: [29.47, 67.65], population: null, aliases: ["Bolan", "Kachi"] },
  { id: "sohbatpur",       name: "Sohbatpur",       division: "Naseerabad", hqName: "Sohbatpur",        hq: [28.52, 68.54], population: null, aliases: [] },
  { id: "usta-muhammad",   name: "Usta Muhammad",   division: "Naseerabad", hqName: "Usta Muhammad",    hq: [28.18, 68.04], population: null, aliases: [] },

  // Kalat Division
  { id: "kalat",           name: "Kalat",           division: "Kalat",     hqName: "Kalat",             hq: [29.03, 66.59], population: null, aliases: [] },
  { id: "mastung",         name: "Mastung",         division: "Kalat",     hqName: "Mastung",           hq: [29.80, 66.85], population: null, aliases: [] },
  { id: "surab",           name: "Surab",           division: "Kalat",     hqName: "Surab",             hq: [28.49, 66.26], population: null, aliases: [] },
  { id: "khuzdar",         name: "Khuzdar",         division: "Kalat",     hqName: "Khuzdar",           hq: [27.81, 66.61], population: null, aliases: [] },
  { id: "awaran",          name: "Awaran",          division: "Kalat",     hqName: "Awaran",            hq: [26.46, 65.23], population: null, aliases: [] },
  { id: "lasbela",         name: "Lasbela",         division: "Kalat",     hqName: "Uthal",             hq: [25.81, 66.62], population: null, aliases: ["Las Bela"] },
  { id: "hub",             name: "Hub",             division: "Kalat",     hqName: "Hub",               hq: [25.05, 66.89], population: null, aliases: [] , summary: "Industrial district next to Karachi." },

  // Rakhshan Division
  { id: "chagai",          name: "Chagai",          division: "Rakhshan",  hqName: "Dalbandin",         hq: [28.89, 64.41], population: null, aliases: ["Chaghi"] , summary: "Pakistan's largest district by area, bordering Iran and Afghanistan, with copper–gold deposits along the Chagai magmatic belt." },
  { id: "nushki",          name: "Nushki",          division: "Rakhshan",  hqName: "Nushki",            hq: [29.55, 66.02], population: null, aliases: ["Noshki"] },
  { id: "kharan",          name: "Kharan",          division: "Rakhshan",  hqName: "Kharan",            hq: [28.58, 65.42], population: null, aliases: [] },
  { id: "washuk",          name: "Washuk",          division: "Rakhshan",  hqName: "Washuk",            hq: [27.73, 64.79], population: null, aliases: [] },

  // Makran Division
  { id: "kech",            name: "Kech",            division: "Makran",    hqName: "Turbat",            hq: [26.00, 63.05], population: null, aliases: ["Turbat"] },
  { id: "gwadar",          name: "Gwadar",          division: "Makran",    hqName: "Gwadar",            hq: [25.12, 62.32], population: null, aliases: [] , summary: "Coastal district on the Arabian Sea and site of the deep-sea port." },
  { id: "panjgur",         name: "Panjgur",         division: "Makran",    hqName: "Panjgur",           hq: [26.96, 64.10], population: null, aliases: [] }
];

IB.data.districtById = Object.fromEntries(IB.data.districts.map(d => [d.id, d]));
IB.data.divisions = [...new Set(IB.data.districts.map(d => d.division))];
