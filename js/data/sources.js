/**
 * Bibliography. Every claim in the research datasets points to one or more of these ids.
 *
 * kind: Company | Government | Press | Think tank | Rights group | Encyclopedia (tertiary) | Research database
 * accessed: the date this desk review read the search listing or page. Primary documents
 *           (contracts, lease deeds, gazettes) have NOT been inspected unless noted.
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.sources = [
  // ---- Reko Diq ----
  { id: "barrick-rd",       kind: "Company",   title: "Barrick Gold: Reko Diq operations page", url: "https://www.barrick.com/operations/reko-diq/default.aspx", accessed: "2026-12-11" },
  { id: "miningcom-rd-fund", kind: "Press",    title: "Mining.com: Barrick Gold, Pakistan set copper-gold project funding structure", url: "https://www.mining.com/barrick-gold-pakistan-set-copper-gold-project-funding-structure/", accessed: "2026-12-11" },
  { id: "dawn-rd-soe",      kind: "Press",     title: "Dawn: report on OGDC, PPL and GHPL each taking an 8.33% interest (publication date not confirmed in review)", url: "https://www.dawn.com/news/1718085", accessed: "2026-12-11" },
  { id: "profit-rd-2025",   kind: "Press",     title: "Profit (Pakistan Today): Barrick reaffirms commitment to Reko Diq amid asset-split speculation, 25 Nov 2025", url: "https://profit.pakistantoday.com.pk/2025/11/25/barrick-reaffirms-commitment-to-pakistans-reko-diq-as-market-speculation-swirls-over-possible-asset-split/", accessed: "2026-12-11" },
  { id: "dawn-rd-challenges", kind: "Press",   title: "Dawn: Challenges of Reko Diq", url: "https://www.dawn.com/news/1893990", accessed: "2026-12-11" },
  { id: "rid-rd",           kind: "Rights group", title: "Coalition for Human Rights in Development: Reko Diq, 'A recipe for disaster'", url: "https://rightsindevelopment.org/news/reko-diq/", accessed: "2026-12-11" },
  { id: "lowy-rd",          kind: "Think tank", title: "Lowy Institute (The Interpreter): Reko Diq, a mine attack threatens Munir's Middle East ambitions", url: "https://www.lowyinstitute.org/the-interpreter/reko-diq-a-mine-attack-threatens-munir-s-middle-east-ambitions", accessed: "2026-12-11" },

  // ---- Saindak ----
  { id: "dawn-saindak-2017", kind: "Press",    title: "Dawn: Chinese firm to retain control of Saindak until 2022", url: "https://www.dawn.com/news/1366479", accessed: "2026-12-11" },
  { id: "dawn-saindak-2020", kind: "Press",    title: "Dawn: Chinese company allowed exploration in Saindak area (East Ore Body)", url: "https://www.dawn.com/news/1566257", accessed: "2026-12-11" },
  { id: "et-saindak-2022",  kind: "Press",     title: "Express Tribune: Saindak project lease extended for 15 more years (2022)", url: "https://tribune.com.pk/story/2342888/entertainment", accessed: "2026-12-11" },
  { id: "wiki-saindak",     kind: "Encyclopedia (tertiary)", title: "Wikipedia: Saindak Copper Gold Mine", url: "https://en.wikipedia.org/wiki/Saindak_Copper_Gold_Mine", accessed: "2026-12-11" },

  // ---- Duddar ----
  { id: "dawn-duddar-2019", kind: "Press",     title: "Dawn: Celebration as lead-zinc mining project achieves its full capacity", url: "https://www.dawn.com/news/1524982", accessed: "2026-12-11" },
  { id: "aiddata-duddar",   kind: "Research database", title: "AidData: CDB provides $54 million loan for Duddar Lead-Zinc Mine Project", url: "https://china.aiddata.org/projects/35306", accessed: "2026-12-11" },
  { id: "wiki-duddar",      kind: "Encyclopedia (tertiary)", title: "Wikipedia: Duddar mine", url: "https://en.wikipedia.org/wiki/Duddar_mine", accessed: "2026-12-11" },

  // ---- Chamalang / Muslim Bagh ----
  { id: "et-chamalang",     kind: "Press",     title: "Express Tribune: Balochistan, the story of Chamalang mines", url: "https://tribune.com.pk/story/2501780/entertainment", accessed: "2026-12-11" },
  { id: "wiki-chamalang",   kind: "Encyclopedia (tertiary)", title: "Wikipedia: Chamalang Coal Mines", url: "https://en.wikipedia.org/wiki/Chamalang_Coal_Mines", accessed: "2026-12-11" },
  { id: "dawn-mbagh-2026",  kind: "Press",     title: "Dawn: CM Bugti, JUI-F agree to form body on mines dispute (Muslim Bagh chromite)", url: "https://www.dawn.com/news/1991812", accessed: "2026-12-11" },
  { id: "mmd-idle-leases",  kind: "Government", title: "Balochistan Mines & Minerals Development Department: notice on 144 idle mining leases", url: "https://mmd.balochistan.gov.pk/?p=108", accessed: "2026-12-11" },

  // ---- Military, FWO, SIFC, policy ----
  { id: "reuters-fwo-2019", kind: "Press",     title: "Reuters via Mining.com: Pakistan military eyes key role developing giant copper and gold mine (2019)", url: "https://www.mining.com/web/pakistan-military-eyes-key-role-developing-giant-copper-gold-mine/", accessed: "2026-12-11" },
  { id: "thenews-fwo-rd",   kind: "Press",     title: "The News: FWO may take part in Reko Diq project", url: "https://thenews.com.pk/print/443180-fwo-may-take-part-in-reko-diq-project", accessed: "2026-12-11" },
  { id: "dawn-army-pledge", kind: "Press",     title: "Dawn: Army will secure investors invited to tap resources (Pakistan Minerals Investment Forum, April 2025)", url: "https://www.dawn.com/news/1902985", accessed: "2026-12-11" },
  { id: "dawn-mines-act-analysis", kind: "Press", title: "Dawn (analysis): Balochistan's mining law reignites debate on resource control", url: "https://www.dawn.com/news/1930046", accessed: "2026-12-11" },
  { id: "diplomat-mines-act", kind: "Press",   title: "The Diplomat: Why the Balochistan Mines and Minerals Act was enacted swiftly and silently (April 2025)", url: "https://thediplomat.com/2025/04/why-the-balochistan-mines-and-minerals-act-was-enacted-swiftly-and-silently/", accessed: "2026-12-11" },
  { id: "dawn-mining-bill-autonomy", kind: "Press", title: "Dawn (opinion): Mining bill & autonomy", url: "https://www.dawn.com/news/1904967", accessed: "2026-12-11" },
  { id: "dawn-centres-shadow", kind: "Press",  title: "Dawn (editorial/opinion): Centre's shadow", url: "https://www.dawn.com/news/1906044", accessed: "2026-12-11" },
  { id: "dawn-raisani",     kind: "Press",     title: "Dawn: Mines Act allows Centre to 'plunder provincial assets', says former senator", url: "https://www.dawn.com/news/1973630", accessed: "2026-12-11" },

  // ---- Installations ----
  { id: "wiki-navy-bases",  kind: "Encyclopedia (tertiary)", title: "Wikipedia: List of Pakistan Navy bases", url: "https://en.wikipedia.org/wiki/List_of_Pakistan_Navy_bases", accessed: "2026-12-11" },
  { id: "dawn-ormara",      kind: "Press",     title: "Dawn: Inside Jinnah Naval Base Ormara, diary of an 'embedded' journalist", url: "https://www.dawn.com/news/1243078", accessed: "2026-12-11" },
  { id: "et-ormara-2014",   kind: "Press",     title: "Express Tribune: Journalists' visit, Navy to shift focus to Ormara base (2014)", url: "https://tribune.com.pk/story/698317/entertainment", accessed: "2026-12-11" },
  { id: "wiki-paf-bases",   kind: "Encyclopedia (tertiary)", title: "Wikipedia: List of Pakistan Air Force bases", url: "https://en.wikipedia.org/wiki/List_of_Pakistan_Air_Force_bases", accessed: "2026-12-11" },
  { id: "wiki-samungli",    kind: "Encyclopedia (tertiary)", title: "Wikipedia: PAF Base Samungli", url: "https://en.wikipedia.org/wiki/PAF_Base_Samungli", accessed: "2026-12-11" },
  { id: "wiki-cscq",        kind: "Encyclopedia (tertiary)", title: "Wikipedia: Command and Staff College Quetta", url: "https://en.wikipedia.org/wiki/Command_and_Staff_College_Quetta", accessed: "2026-12-11" },
  { id: "dawn-shamsi-2011", kind: "Press",     title: "Dawn: US personnel vacate Shamsi airbase (Dec 2011)", url: "https://www.dawn.com/news/679744", accessed: "2026-12-11" },
  { id: "aj-shamsi-2011",   kind: "Press",     title: "Al Jazeera: Pakistan stops US from using 'drone base' (June 2011)", url: "https://www.aljazeera.com/news/2011/6/30/pakistan-stops-us-from-using-drone-base", accessed: "2026-12-11" },
  { id: "wiki-chagai1",     kind: "Encyclopedia (tertiary)", title: "Wikipedia: Chagai-I", url: "https://en.wikipedia.org/wiki/Chagai-I", accessed: "2026-12-11" },
  { id: "wiki-chagai2",     kind: "Encyclopedia (tertiary)", title: "Wikipedia: Chagai-II", url: "https://en.wikipedia.org/wiki/Chagai-II", accessed: "2026-12-11" },
  { id: "fas-raskoh",       kind: "Think tank", title: "Federation of American Scientists: Ras Koh facility guide", url: "https://nuke.fas.org/guide/pakistan/facility/ras_koh.htm", accessed: "2026-12-11" }
];

IB.data.sourceById = Object.fromEntries(IB.data.sources.map(s => [s.id, s]));
