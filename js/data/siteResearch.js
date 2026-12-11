/**
 * Research layer for mining sites. Desk review, 2026-12-11.
 *
 * This file is merged over the base records in sites.js (same id), so it is always clear which
 * fields came from research and which are still illustrative placeholders.
 *
 *  - actors:    [{ id, role }]                    -> js/data/actors.js
 *  - stakes:    [{ actor, share, note, sources }] -> reported ownership; share is a % or null
 *  - conflicts: points where sources disagree, kept rather than resolved
 *  - sourceIds: bibliography ids (js/data/sources.js)
 *  - lastReviewed: date of the desk review. Primary documents were NOT inspected, so
 *    `lastVerified` stays null.
 *
 * Coordinates remain approximate placements. The research did not cover locations.
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.siteResearch = {
  "reko-diq": {
    confidence: "company",
    operator: "Barrick Gold (operator, 50%)",
    ownership: "50% Barrick · 25% three federal SOEs (OGDC, PPL, GHPL, reported at 8.33% each) · 25% Government of Balochistan (15% fully funded, 10% free-carried).",
    status: "Development (reported). Funding package approved with SIFC support (reported Aug 2025). Barrick reaffirmed its commitment in Nov 2025.",
    history: "A copper–gold porphyry project in the Chagai belt. Its history includes a long international arbitration and later a restructured agreement. Since 2025, the project's security and the military's role in investment protection have been part of public debate.",
    actors: [
      { id: "barrick", role: "Operator, 50%" },
      { id: "ogdcl", role: "8.33% (reported)" },
      { id: "ppl", role: "8.33% (reported)" },
      { id: "ghpl", role: "8.33% (reported)" },
      { id: "gob", role: "25% (15% funded + 10% free-carried)" },
      { id: "sifc", role: "Investment facilitation (reported)" },
      { id: "fwo", role: "Interest in a role reported in 2019; current role unconfirmed" }
    ],
    stakes: [
      { actor: "barrick", share: 50, sources: ["barrick-rd"] },
      { actor: "gob", share: 25, note: "15% fully funded + 10% free-carried", sources: ["barrick-rd"] },
      { actor: "ogdcl", share: 8.33, sources: ["dawn-rd-soe"] },
      { actor: "ppl", share: 8.33, sources: ["dawn-rd-soe"] },
      { actor: "ghpl", share: 8.33, sources: ["dawn-rd-soe"] }
    ],
    conflicts: [
      "One source reports Barrick slowing activity pending a security review; this review could not confirm it in a second source.",
      "The date of the Dawn article giving the 8.33% SOE split was not confirmed."
    ],
    sourceIds: ["barrick-rd", "miningcom-rd-fund", "dawn-rd-soe", "profit-rd-2025", "dawn-rd-challenges", "reuters-fwo-2019", "rid-rd", "lowy-rd"],
    lastReviewed: "2026-12-11"
  },

  "saindak": {
    confidence: "independent",
    operator: "MCC subsidiary under lease from Saindak Metals Ltd (Chinese state-owned MCC group)",
    ownership: "Owned by Saindak Metals Ltd (federal). 2022 revised terms: profit split 53:47 in Pakistan's favour (was 50:50), and royalty to Balochistan 6.5% of sales revenue (was 5%).",
    status: "Operating under a lease extended by 15 years in 2022 (reported).",
    history: "Developed as a federal project and leased to MCC. Extended in 2017 to Oct 2022, and the East Ore Body was opened to exploration in 2020. Revised terms and a 15-year extension followed in 2022.",
    actors: [
      { id: "sml", role: "Owner (federal SOE), 53% profit share" },
      { id: "mcc", role: "Operator under lease, 47% profit share" },
      { id: "gob", role: "Royalty 6.5% of sales" },
      { id: "gop", role: "Owner of SML; approved extensions" }
    ],
    stakes: [
      { actor: "sml", share: 53, note: "profit share under 2022 terms, not equity", sources: ["et-saindak-2022"] },
      { actor: "mcc", share: 47, note: "profit share under 2022 terms, not equity", sources: ["et-saindak-2022"] }
    ],
    conflicts: [
      "A 2011 report gives equity as Balochistan 35%, federal 15%, MCC 50%. Its relationship to the 2022 profit split is unclear.",
      "Sources describe both five-year and 15-year extensions at different points."
    ],
    sourceIds: ["dawn-saindak-2017", "dawn-saindak-2020", "et-saindak-2022", "wiki-saindak"],
    lastReviewed: "2026-12-11"
  },

  "duddar": {
    confidence: "independent",
    operator: "MCC Huaye Duddar (MHD) Mining Co. (Pvt) Ltd",
    ownership: "Chinese-led joint venture with MCC as majority shareholder (51%). The minority holders differ between sources.",
    status: "Reported at full capacity (500,000 t/yr) in Dec 2019. It was previously suspended (2012) and restored by 2017.",
    history: "Started from a 2002 MoU, with construction beginning 2005. China Development Bank loan of $54M (AidData). Located in Kanraj Tehsil, Lasbela, and described as Pakistan's largest underground lead–zinc mine.",
    actors: [
      { id: "mcc-huaye-duddar", role: "Operating company" },
      { id: "mcc", role: "51% (reported)" },
      { id: "hunan-nonferrous", role: "Minority (disputed split)" }
    ],
    stakes: [
      { actor: "mcc", share: 51, sources: ["wiki-duddar", "aiddata-duddar"] },
      { actor: "hunan-nonferrous", share: 49, note: "Wikipedia: Hunan Nonferrous 49%. AidData: Hunan Zhuzhou smelter 34% + Huangshaping mine 15%", sources: ["wiki-duddar", "aiddata-duddar"] }
    ],
    conflicts: ["The minority shareholder structure differs between Wikipedia and AidData.", "Reserve figures (about 50 Mt ore) come from a tertiary source only."],
    sourceIds: ["dawn-duddar-2019", "aiddata-duddar", "wiki-duddar"],
    lastReviewed: "2026-12-11"
  },

  "chamalang": {
    confidence: "independent",
    operator: "Tribal/lease arrangement reopened with army brokering (reported)",
    status: "Operating (reported): about 200–250 trucks of coal a day, mostly sold to brick kilns.",
    history: "Shut for more than 30 years amid a tribal dispute, then reopened in a deal between the two tribes brokered by the army. Security came from a mixed force of army, FC, constabulary and Levies, described in another source as a 2,500-strong 'Chamalang Guard' recruited mainly from the Marri tribe.",
    actors: [{ id: "pak-army", role: "Brokered the reopening; security" }],
    conflicts: ["Force composition and size differ between sources (about 800 army + 250 FC + 450 constabulary, versus a 2,500-strong 'Chamalang Guard')."],
    sourceIds: ["et-chamalang", "wiki-chamalang"],
    lastReviewed: "2026-12-11"
  },

  "muslim-bagh": {
    confidence: "independent",
    operator: "A few local companies (unnamed in sources). A state-backed Pakistan Chrome Mines project closed in 1989.",
    status: "Contested. In April 2026 the provincial government and JUI-F agreed to form a committee after local tribes objected to a chromite allotment given to a non-local.",
    actors: [{ id: "gob", role: "Lease authority; dispute committee" }],
    conflicts: ["The allottee in the 2026 dispute is not named in the sources reviewed."],
    sourceIds: ["dawn-mbagh-2026", "mmd-idle-leases"],
    lastReviewed: "2026-12-11"
  }
};

// Merge research over base records.
IB.data.sites.forEach(site => {
  const r = IB.data.siteResearch[site.id];
  if (r) Object.assign(site, r, { researched: true });
});
