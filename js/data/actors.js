/**
 * Actors: companies, state bodies and military or military-linked entities that appear in the
 * research records. Sites and installations reference these ids.
 *
 * type: company | state-enterprise | government | military | military-commercial | civil-military
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.actorTypes = {
  "company":             { label: "Private / listed company",   color: "#a77bff" },
  "state-enterprise":    { label: "State-owned enterprise",     color: "#4f8cff" },
  "government":          { label: "Government",                 color: "#2bb3c0" },
  "military":            { label: "Armed forces",               color: "#c2413a" },
  "military-commercial": { label: "Military-run commercial body", color: "#e0703a" },
  "civil-military":      { label: "Civil-military body",        color: "#f5c542" }
};

IB.data.actors = [
  { id: "barrick", name: "Barrick Gold Corporation", type: "company", country: "Canada",
    summary: "Listed gold and copper miner. It reports a 50% interest in Reko Diq and is the project's operator.", sources: ["barrick-rd"] },
  { id: "ogdcl", name: "Oil & Gas Development Company (OGDC)", type: "state-enterprise", country: "Pakistan",
    summary: "Federal SOE. Reported to hold an 8.33% interest in Reko Diq through an associated company.", sources: ["dawn-rd-soe"] },
  { id: "ppl", name: "Pakistan Petroleum Limited (PPL)", type: "state-enterprise", country: "Pakistan",
    summary: "Federal SOE. Reported to hold an 8.33% interest in Reko Diq through an associated company.", sources: ["dawn-rd-soe"] },
  { id: "ghpl", name: "Government Holdings (Private) Limited (GHPL)", type: "state-enterprise", country: "Pakistan",
    summary: "Federal SOE. Reported to hold an 8.33% interest in Reko Diq through an associated company.", sources: ["dawn-rd-soe"] },
  { id: "gob", name: "Government of Balochistan", type: "government", country: "Pakistan",
    summary: "Provincial government. Holds 25% of Reko Diq per Barrick (15% fully funded, 10% free-carried), receives Saindak royalties, and issues mining leases through the Mines & Minerals Development Department.", sources: ["barrick-rd", "et-saindak-2022", "mmd-idle-leases"] },
  { id: "gop", name: "Government of Pakistan (federal)", type: "government", country: "Pakistan",
    summary: "Federal government. Owns Saindak Metals Ltd, and its SOEs hold 25% of Reko Diq.", sources: ["et-saindak-2022", "barrick-rd"] },
  { id: "sml", name: "Saindak Metals Limited (SML)", type: "state-enterprise", country: "Pakistan",
    summary: "Federal state-owned company that owns the Saindak project, which it leases to an MCC subsidiary. Its profit share rose from 50% to 53% under the 2022 revised terms.", sources: ["et-saindak-2022"] },
  { id: "mcc", name: "Metallurgical Corporation of China (MCC)", type: "state-enterprise", country: "China",
    summary: "Chinese state-owned group. It operates Saindak through a subsidiary and holds the majority stake in the Duddar venture.", sources: ["dawn-saindak-2017", "wiki-duddar", "aiddata-duddar"] },
  { id: "mcc-huaye-duddar", name: "MCC Huaye Duddar (MHD) Mining Co. (Pvt) Ltd", type: "company", country: "China / Pakistan",
    summary: "Operating company of the Duddar lead–zinc mine in Lasbela.", sources: ["dawn-duddar-2019"] },
  { id: "hunan-nonferrous", name: "Hunan non-ferrous metals entities", type: "state-enterprise", country: "China",
    summary: "Minority partners in Duddar. Sources disagree on which entities hold the stakes and how large they are.", sources: ["wiki-duddar", "aiddata-duddar"] },
  { id: "fwo", name: "Frontier Works Organization (FWO)", type: "military-commercial", country: "Pakistan",
    summary: "Pakistan Army engineering organisation that also works commercially. Reported in 2019 to be interested in a role in Reko Diq, and in the 1980s it built tunnels in Chagai.", sources: ["reuters-fwo-2019", "thenews-fwo-rd"] },
  { id: "sifc", name: "Special Investment Facilitation Council (SIFC)", type: "civil-military", country: "Pakistan",
    summary: "Federal body that brings together civilian and military leadership, including the army chief, to fast-track investment. Critics link it to the 2025 Balochistan Mines & Minerals Act through the Minerals Investment Facilitation Authority (MIFA).", sources: ["diplomat-mines-act", "dawn-army-pledge"] },
  { id: "pak-army", name: "Pakistan Army", type: "military", country: "Pakistan",
    summary: "Garrisoned in Quetta Cantonment. In 2025 the army chief publicly pledged security for mining investors, and the army brokered the reopening of the Chamalang coal mines.", sources: ["dawn-army-pledge", "et-chamalang", "wiki-cscq"] },
  { id: "pak-navy", name: "Pakistan Navy", type: "military", country: "Pakistan",
    summary: "Runs bases and air stations along the Makran coast (Ormara, Gwadar, Pasni, Turbat).", sources: ["wiki-navy-bases"] },
  { id: "paf", name: "Pakistan Air Force", type: "military", country: "Pakistan",
    summary: "Main operating base at Samungli (Quetta) and a forward base listed at Pasni.", sources: ["wiki-paf-bases", "wiki-samungli"] },
  { id: "us-gov", name: "United States (CIA / US forces)", type: "military", country: "United States",
    summary: "Used Shamsi airfield for drone support until it was vacated in December 2011.", sources: ["dawn-shamsi-2011", "aj-shamsi-2011"] }
];

IB.data.actorById = Object.fromEntries(IB.data.actors.map(a => [a.id, a]));
