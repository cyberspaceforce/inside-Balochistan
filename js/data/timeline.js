/**
 * Sourced timeline. `date` may be YYYY, YYYY-MM or YYYY-MM-DD; precision follows the sources.
 * theme: extraction | military | policy | security
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.timelineThemes = {
  extraction: { label: "Extraction & ownership", color: "#e0a458" },
  military:   { label: "Military installations",  color: "#c2413a" },
  policy:     { label: "Law & governance",        color: "#4f8cff" },
  security:   { label: "Security & investment",   color: "#a77bff" }
};

IB.data.timeline = [
  { date: "1907",       theme: "military",   title: "Staff College moves to Quetta", text: "The army staff college, founded at Deolali in 1905, moves to Quetta Cantonment.", sources: ["wiki-cscq"], links: [{ type: "installation", id: "quetta-cantt" }] },
  { date: "1978-03-31", theme: "military",   title: "Samungli becomes a main operating base", text: "PAF Samungli is upgraded from satellite to main operating base.", sources: ["wiki-samungli"], links: [{ type: "installation", id: "samungli" }] },
  { date: "1998-05-28", theme: "military",   title: "Chagai-I nuclear tests", text: "Underground tests at Ras Koh Hills, followed by Chagai-II in the Kharan Desert on 30 May.", sources: ["wiki-chagai1", "wiki-chagai2"], links: [{ type: "installation", id: "ras-koh" }] },
  { date: "2011-12-11", theme: "military",   title: "US vacates Shamsi airfield", text: "After Pakistan's ultimatum following the NATO strike that killed 24 Pakistani soldiers.", sources: ["dawn-shamsi-2011", "aj-shamsi-2011"], links: [{ type: "installation", id: "shamsi" }] },
  { date: "2017",       theme: "extraction", title: "Saindak lease extended to Oct 2022", text: "Extended with the consent of Balochistan and cabinet approval, on condition of no financial obligation for the federal government.", sources: ["dawn-saindak-2017"], links: [{ type: "site", id: "saindak" }] },
  { date: "2019-03",    theme: "security",   title: "Military signals interest in Reko Diq", text: "Reuters reports the military spokesman saying FWO 'may work at par with other competitors' if the project is viable.", sources: ["reuters-fwo-2019", "thenews-fwo-rd"], links: [{ type: "site", id: "reko-diq" }, { type: "actor", id: "fwo" }] },
  { date: "2019-12-29", theme: "extraction", title: "Duddar reaches full capacity", text: "MCC Huaye Duddar Mining marks full annual capacity of 500,000 tonnes.", sources: ["dawn-duddar-2019"], links: [{ type: "site", id: "duddar" }] },
  { date: "2020",       theme: "extraction", title: "Saindak East Ore Body opened to MCC", text: "Balochistan allows exploration and development of the East Ore Body.", sources: ["dawn-saindak-2020"], links: [{ type: "site", id: "saindak" }] },
  { date: "2022",       theme: "extraction", title: "Saindak revised terms, +15 years", text: "SML's profit share rises from 50% to 53%, and Balochistan's royalty from 5% to 6.5% of sales revenue.", sources: ["et-saindak-2022"], links: [{ type: "site", id: "saindak" }] },
  { date: "2025-03",    theme: "policy",     title: "Balochistan Mines & Minerals Act 2025 passed", text: "Passed by the provincial assembly (sources give 12 or 14 March). Critics argue it gives federal bodies linked to the SIFC precedence over provincial departments.", sources: ["dawn-mines-act-analysis", "diplomat-mines-act"], links: [{ type: "actor", id: "sifc" }] },
  { date: "2025-04",    theme: "security",   title: "Army chief pledges security for mining investors", text: "At the Pakistan Minerals Investment Forum, the army chief pledges full security support for investors.", sources: ["dawn-army-pledge"], links: [{ type: "actor", id: "pak-army" }] },
  { date: "2025-11-25", theme: "extraction", title: "Barrick reaffirms Reko Diq commitment", text: "Amid market speculation over a possible split of Barrick's assets.", sources: ["profit-rd-2025"], links: [{ type: "site", id: "reko-diq" }] },
  { date: "2026-04",    theme: "policy",     title: "Muslim Bagh chromite dispute committee", text: "The chief minister and JUI-F agree to form a committee after local tribes object to a chromite allotment given to a non-local.", sources: ["dawn-mbagh-2026"], links: [{ type: "site", id: "muslim-bagh" }] }
];
