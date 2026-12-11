/**
 * Conflict & human-rights research layer. Desk review, 2026-12-11.
 *
 * Principles:
 *  - Every allegation is attributed to whoever makes it. Nothing here is presented as an
 *    adjudicated finding unless a court or official inquiry found it.
 *  - Violence by state forces (alleged) and by armed groups (claimed or attributed) are recorded
 *    the same way and with the same sourcing.
 *  - Counts from different bodies use different methods and are shown side by side, never merged.
 *  - Incidents are placed at district level only. No individual victim profiles beyond what
 *    named public reports already state.
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

// Extra sources for this layer, merged into the main bibliography.
[
  { id: "hrcp-2025-pr",   kind: "Rights group", title: "HRCP press release: 'Balochistan's Crisis of Trust' fact-finding report (6 Aug 2025)", url: "https://hrcp-web.org/hrcpweb/?p=9980" },
  { id: "dawn-hrcp-2025", kind: "Press",        title: "Dawn: Enforced disappearances, other issues fuelling public alienation, political instability in Balochistan: HRCP", url: "https://www.dawn.com/news/1929114" },
  { id: "dawn-hrcp-grave", kind: "Press",       title: "Dawn: HRCP warns of 'grave' human rights crisis in Balochistan", url: "https://www.dawn.com/news/1929226" },
  { id: "geo-factcheck-ed", kind: "Press",      title: "Geo Fact-check: Punjab and Sindh do not have more cases of enforced disappearances than Balochistan", url: "https://www.geo.tv/latest/625249-fact-check-punjab-and-sindh-do-not-have-more-cases-of-enforced-disappearances-than-balochistan" },
  { id: "app-coied-2025", kind: "Government",   title: "APP: 8,986 out of 10,636 cases disposed of between March 2011 and Sept 2025 (Commission of Inquiry on Enforced Disappearances)", url: "https://www.app.com.pk/?p=1079556" },
  { id: "amnesty-byc-2025", kind: "Rights group", title: "Amnesty International: Pakistan, systematic attacks and relentless crackdown on Baloch activists must end (March 2025)", url: "https://www.amnesty.org/en/latest/news/2025/03/pakistan-systematic-attacks-and-relentless-crackdown-on-baloch-activists-must-end/" },
  { id: "jurist-byc-2025-07", kind: "Press",    title: "JURIST: Pakistan urged to release unlawfully detained Baloch activists (July 2025)", url: "https://www.jurist.org/news/2025/07/pakistan-urged-to-release-unlawfully-detained-baloch-activists/" },
  { id: "dawn-un-2025",   kind: "Press",        title: "Dawn: Islamabad urged not to conflate advocacy with terrorism (UN experts, 2025)", url: "https://www.dawn.com/news/1907450" },
  { id: "ecoi-un-2025",   kind: "Research database", title: "ecoi.net: UN experts urge Pakistan to address human rights violations in Balochistan", url: "https://www.ecoi.net/de/dokument/2124832.html" },
  { id: "jurist-un-2026", kind: "Press",        title: "JURIST: Death of Baloch student raises concerns amid enforced disappearances and extrajudicial killings, UN experts say (Sept 2026)", url: "https://jurist.org/news/2026/09/death-of-baloch-student-raises-concerns-amid-enforced-disappearances-and-extrajudicial-killings-un-experts-say/" },
  { id: "hrw-wr-2026",    kind: "Rights group", title: "Human Rights Watch: World Report 2026, Pakistan chapter", url: "https://www.hrw.org/world-report/2026/country-chapters/pakistan" },
  { id: "statesman-paank", kind: "Press",       title: "The Statesman: 785 enforced disappearances, 121 killings documented in first half of 2025, says Paank", url: "https://www.thestatesman.com/world/pakistan-785-enforced-disappearances-121-killings-documented-in-first-half-of-2025-says-paank-1503471779.html" },
  { id: "tribune-in-hrcb", kind: "Press",       title: "Tribune India: Human Rights Council of Balochistan highlights escalation of state violence", url: "https://www.tribuneindia.com/news/world/human-rights-council-of-balochistan-highlights-shocking-escalation-of-state-violence-in-region" },
  { id: "dawn-musakhail", kind: "Press",        title: "Dawn: 23 travellers offloaded, shot dead in Balochistan's Musakhail after identity check (Aug 2024)", url: "https://www.dawn.com/news/1854830" },
  { id: "dawn-aug24-attacks", kind: "Press",    title: "Dawn: Balochistan rocked by violence as multiple attacks claim more than 50 lives (Aug 2024)", url: "https://www.dawn.com/news/1854838" },
  { id: "aj-jaffar",      kind: "Press",        title: "Al Jazeera: Deadly Pakistan train hijack, what happened (March 2025)", url: "https://aljazeera.com/news/2025/3/11/deadly-pakistan-train-hijack-what-happened-and-whats-next" },
  { id: "dawn-jaffar-end", kind: "Press",       title: "Dawn: Balochistan standoff ends after all Jaffar Express hostages rescued", url: "https://www.dawn.com/news/1897595" },
  { id: "dawn-ispr-india", kind: "Press",       title: "Dawn: Military vows to crush Balochistan terrorists, abettors (ISPR press conference)", url: "https://www.dawn.com/news/1897969" },
  { id: "radio-fitna",    kind: "Government",   title: "Radio Pakistan: Govt officially designates all terrorist organizations operating in Balochistan as 'Fitna al-Hindustan' (31 May 2025)", url: "https://radio.gov.pk/31-05-2025/govt-officially-designates-all-terrorist-organizations-operating-in-balochistan-as-fitna-al-hindustan" },
  { id: "fedreg-bla",     kind: "Government",   title: "US Federal Register: designation of the BLA as a Foreign Terrorist Organization (2025)", url: "https://public-inspection.federalregister.gov/2025-15292.pdf" },
  { id: "dawn-fo-welcomes", kind: "Press",      title: "Dawn: Pakistan welcomes US designation of BLA, Majeed Brigade", url: "https://www.dawn.com/news/1930408" }
].forEach(s => {
  s.accessed = "2026-12-11";
  IB.data.sources.push(s);
  IB.data.sourceById[s.id] = s;
});

// Additional actors.
[
  { id: "fc", name: "Frontier Corps (FC) Balochistan", type: "military", country: "Pakistan",
    summary: "Paramilitary force under the Interior Ministry, officered by the army. Named by Baloch rights groups as the main alleged perpetrator of disappearances. These are allegations, not adjudicated findings.", sources: ["tribune-in-hrcb"] },
  { id: "ispr", name: "Inter-Services Public Relations (ISPR)", type: "military", country: "Pakistan",
    summary: "The military's media wing and the main source of official casualty figures and the state's counter-terrorism narrative.", sources: ["dawn-ispr-india", "dawn-jaffar-end"] },
  { id: "bla", name: "Baloch Liberation Army (BLA)", type: "armed-group", country: "Pakistan",
    summary: "Separatist armed group. Claimed the 2024 Musakhail killings and the 2025 Jaffar Express hijacking. Designated by Pakistan ('Fitna al-Hindustan') and by the US (FTO, 2025).", sources: ["dawn-musakhail", "aj-jaffar", "radio-fitna", "fedreg-bla"] },
  { id: "blf", name: "Balochistan Liberation Front (BLF)", type: "armed-group", country: "Pakistan",
    summary: "Separatist armed group. It falls under Pakistan's 'Fitna al-Hindustan' designation of groups operating in Balochistan. Specific incidents are not yet researched in this dataset.", sources: ["radio-fitna"] },
  { id: "byc", name: "Baloch Yakjehti Committee (BYC)", type: "civil-society", country: "Pakistan",
    summary: "Rights movement campaigning against enforced disappearances. Its leader Mahrang Baloch and others were detained in March 2025 under public-order and anti-terrorism laws, and Amnesty and UN experts called for their release.", sources: ["amnesty-byc-2025", "jurist-byc-2025-07"] },
  { id: "hrcp", name: "Human Rights Commission of Pakistan (HRCP)", type: "civil-society", country: "Pakistan",
    summary: "Independent national rights NGO. Its 2025 fact-finding mission called enforced disappearances the most urgent rights concern in Balochistan.", sources: ["hrcp-2025-pr", "dawn-hrcp-2025"] },
  { id: "coied", name: "Commission of Inquiry on Enforced Disappearances (COIED)", type: "government", country: "Pakistan",
    summary: "Official federal commission that publishes monthly case counts. Nationally: 10,636 cases received and 8,986 disposed of, March 2011 to Sept 2025.", sources: ["app-coied-2025"] },
  { id: "un-wgeid", name: "UN Special Procedures (WGEID and Special Rapporteurs)", type: "international", country: "International",
    summary: "UN experts who have issued statements and communications on Balochistan in 2025 and 2026 alleging enforced disappearances, torture and extrajudicial killings. Pakistan rejected an earlier statement as based on 'selective and unverified media reports'.", sources: ["dawn-un-2025", "jurist-un-2026"] }
].forEach(a => { IB.data.actors.push(a); IB.data.actorById[a.id] = a; });

Object.assign(IB.data.actorTypes, {
  "armed-group":   { label: "Armed group (designated)", color: "#8a8f7a" },
  "civil-society": { label: "Civil society / rights body", color: "#3fb68b" },
  "international": { label: "International body", color: "#7fa7d8" }
});

/**
 * Enforced-disappearance counts. Each body counts differently (definitions, periods, verification).
 * The UI shows them side by side with method notes. They are never summed or averaged.
 */
IB.data.disappearanceCounts = [
  { body: "Balochistan Police", stance: "state", period: "2025 (new cases registered)", value: 46, method: "Cases registered by police, as cited in the HRCP 2025 report.", sources: ["dawn-hrcp-2025"] },
  { body: "COIED (federal commission)", stance: "state", period: "2011 – Aug 2025 (cumulative, Balochistan)", value: 2708, method: "Cases received by the official commission (Geo fact-check of COIED data). Many are recorded as 'disposed of', which includes people traced.", sources: ["geo-factcheck-ed", "app-coied-2025"] },
  { body: "Paank (Baloch National Movement)", stance: "advocacy", period: "Jan – Jun 2025", value: 785, method: "Documentation by a rights wing of a Baloch nationalist party. Also reports 121 killings in the same period.", sources: ["statesman-paank"] },
  { body: "Human Rights Council of Balochistan", stance: "advocacy", period: "2025 (full year)", value: 1482, method: "Baloch-focused rights group. Reports a 79% rise on 2024 and names the FC as the alleged main perpetrator.", sources: ["tribune-in-hrcb"] }
];

/**
 * Documented incidents. `attribution` records who is said to be responsible and on what basis:
 *   state-alleged     – rights bodies or UN experts allege state responsibility
 *   militant-claimed  – an armed group claimed responsibility
 *   state-action      – an acknowledged state action (arrest, law, designation)
 * District-level placement only.
 */
IB.data.attributionTypes = {
  "state-alleged":    { label: "State forces (alleged)", color: "#d9534f" },
  "militant-claimed": { label: "Armed group (claimed)",  color: "#7fd0e0" },
  "state-action":     { label: "State action (acknowledged)", color: "#d4a23a" }
};

IB.data.incidents = [
  {
    id: "noshki-2024", date: "2024-04", district: "nushki", attribution: "militant-claimed",
    title: "Passengers offloaded and shot near Noshki",
    text: "Officials described an April 2024 incident near Noshki in which nine passengers were taken off a bus after ID checks and shot. Responsibility needs a dedicated source; officials linked it to the later Musakhail pattern.",
    toll: "9 killed (official)", sources: ["dawn-musakhail"]
  },
  {
    id: "musakhail-2024", date: "2024-08-26", district: "musakhel", attribution: "militant-claimed", actor: "bla",
    title: "Musakhail highway killings",
    text: "Gunmen blocked the highway, checked identity cards and shot people identified as being from Punjab, mainly from southern Punjab and some from KP. The BLA claimed the attack, saying it targeted military personnel in civilian clothes; officials said those killed were travellers and drivers. It was one of several coordinated attacks that day.",
    toll: "23 killed (official)", conflicts: ["Reports differ on the number of vehicles burned (12 vs 35)."],
    sources: ["dawn-musakhail", "dawn-aug24-attacks"]
  },
  {
    id: "jaffar-2025", date: "2025-03-11", district: "kachhi", attribution: "militant-claimed", actor: "bla",
    title: "Jaffar Express hijacking",
    text: "The BLA hijacked the Quetta–Peshawar train in the Bolan area. After a roughly 30-hour siege the military said all 33 attackers were killed and more than 300 passengers rescued. ISPR linked the attack to India.",
    toll: "26–31 killed (ISPR figures conflict)",
    conflicts: ["ISPR's 26 vs 31 death tolls are not reconciled in the sources.", "The BLA claimed it executed 50 more captives; this is not independently verified."],
    sources: ["aj-jaffar", "dawn-jaffar-end", "dawn-ispr-india"]
  },
  {
    id: "byc-crackdown-2025", date: "2025-03-22", district: "quetta", attribution: "state-action", actor: "byc",
    title: "BYC sit-in dispersed; Mahrang Baloch detained",
    text: "After CTD officials detained activists Bebarg and Hammal Zehri, police broke up a BYC sit-in in Quetta and detained BYC leader Mahrang Baloch with others, under the Maintenance of Public Order Ordinance and, later, terrorism charges. BYC said three people were killed at the sit-in. Amnesty called it a 'systematic attack on Baloch rights'.",
    toll: "3 killed (BYC claim)", conflicts: ["The death toll at the sit-in is BYC's claim and has not been independently confirmed in the sources reviewed.", "Sources give 21 or 22 March for the arrest."],
    sources: ["amnesty-byc-2025", "jurist-byc-2025-07"]
  },
  {
    id: "un-2025", date: "2025-04", district: "quetta", attribution: "state-alleged",
    title: "UN experts condemn alleged torture and extrajudicial killings",
    text: "UN experts condemned reports of widespread torture, extrajudicial killings and indiscriminate violence by security forces against peaceful protesters and Baloch rights defenders, and urged Pakistan not to conflate advocacy with terrorism. Pakistan's Foreign Office called such comments based on 'selective and unverified media reports'.",
    sources: ["dawn-un-2025", "ecoi-un-2025"], placement: "Province-wide (shown at Quetta)"
  },
  {
    id: "fitna-2025", date: "2025-05-31", district: "quetta", attribution: "state-action",
    title: "'Fitna al-Hindustan' designation",
    text: "The Interior Ministry directed all government entities to call armed groups operating in Balochistan 'Fitna al-Hindustan', framing them as India-backed.",
    sources: ["radio-fitna"], placement: "Province-wide (shown at Quetta)"
  },
  {
    id: "hrcp-2025", date: "2025-08-06", district: "quetta", attribution: "state-alleged",
    title: "HRCP: enforced disappearances 'most urgent' concern",
    text: "HRCP's fact-finding report described a shift to a 'kill-and-dump' approach, called the Anti-Terrorism (Balochistan Amendment) Act 2025 'deeply problematic', warned against normalising what may be a crime against humanity, and also said militant attacks on civilians must be prosecuted.",
    sources: ["hrcp-2025-pr", "dawn-hrcp-2025", "dawn-hrcp-grave"], placement: "Province-wide (shown at Quetta)"
  },
  {
    id: "us-fto-2025", date: "2025-08", district: "quetta", attribution: "state-action", actor: "bla",
    title: "US designates BLA as Foreign Terrorist Organization",
    text: "The US designated the BLA, with the Majeed Brigade and others as aliases, as a Foreign Terrorist Organization. Pakistan welcomed the decision.",
    sources: ["fedreg-bla", "dawn-fo-welcomes"], placement: "Province-wide (shown at Quetta)"
  },
  {
    id: "un-2026", date: "2026-09", district: "quetta", attribution: "state-alleged",
    title: "UN experts on the death of a Baloch student after alleged disappearance",
    text: "UN experts said the case, which surfaced through police testimony before COIED that he was killed in an alleged 'encounter', reflects a pattern of unlawful detention, torture, enforced disappearance and extrajudicial killing.",
    conflicts: ["Reported via secondary outlets. Check the primary OHCHR release."],
    sources: ["jurist-un-2026"], placement: "Province-wide (shown at Quetta)"
  }
];

IB.data.incidentById = Object.fromEntries(IB.data.incidents.map(i => [i.id, i]));

// Contested question on the counter-terrorism narrative.
IB.data.debates.unshift({
  id: "counterterror",
  question: "Counter-terrorism, or repression of a political movement?",
  context: "The state frames violence in Balochistan as India-backed terrorism ('Fitna al-Hindustan'). Rights bodies document enforced disappearances and alleged extrajudicial killings, and warn that advocacy is being treated as terrorism. Armed groups have also killed civilians, including travellers identified by their ID cards.",
  positions: [
    { holder: "State: ISPR, federal and provincial governments", stance: "Operations target terrorists sponsored by India. Rights groups' disappearance figures are often exaggerated, and UN criticism relies on 'selective and unverified media reports'.", sources: ["dawn-ispr-india", "radio-fitna", "geo-factcheck-ed", "dawn-un-2025"] },
    { holder: "Independent rights bodies: HRCP, Amnesty, UN experts, HRW", stance: "Enforced disappearances are the most urgent concern, with a 'kill-and-dump' pattern. Anti-terror and public-order laws are being used against peaceful activists. Militant attacks on civilians must also be prosecuted.", sources: ["hrcp-2025-pr", "amnesty-byc-2025", "dawn-un-2025", "hrw-wr-2026"] },
    { holder: "Baloch rights movement: BYC, HRCB, Paank", stance: "Disappearances and killings run far above official counts, and the Frontier Corps is the main alleged perpetrator.", sources: ["tribune-in-hrcb", "statesman-paank", "amnesty-byc-2025"] },
    { holder: "Armed groups (BLA), by their own claims", stance: "Claims to target security personnel, including those 'in civilian clothes'. Independent reporting records civilians killed after ID checks and hostages killed in the train siege.", sources: ["dawn-musakhail", "aj-jaffar"] }
  ],
  open: [
    "Why do official counts (46 police registrations in 2025) and advocacy counts (1,482) differ so much? Compare definitions, verification and reporting barriers.",
    "How many COIED 'disposed' cases were people traced alive, found dead, or closed for other reasons? Break down the official data.",
    "Have any security personnel been prosecuted for disappearances or extrajudicial killings in Balochistan? Search court and inquiry records.",
    "What evidence has been made public for the state's claim of foreign sponsorship?",
    "How has the Anti-Terrorism (Balochistan Amendment) Act 2025 been used in practice, and against whom?"
  ]
});

IB.data.timeline.push(
  { date: "2024-08-26", theme: "conflict", title: "Musakhail highway killings", text: "23 travellers killed after ID checks (official); BLA claimed.", sources: ["dawn-musakhail"], links: [{ type: "incident", id: "musakhail-2024" }, { type: "actor", id: "bla" }] },
  { date: "2025-03-11", theme: "conflict", title: "Jaffar Express hijacking", text: "BLA siege; ISPR death tolls of 26–31 conflict.", sources: ["aj-jaffar", "dawn-jaffar-end"], links: [{ type: "incident", id: "jaffar-2025" }, { type: "actor", id: "bla" }] },
  { date: "2025-03-22", theme: "rights", title: "BYC leaders detained", text: "Mahrang Baloch and others held under MPO / anti-terror law; Amnesty and UN experts call for release.", sources: ["amnesty-byc-2025"], links: [{ type: "incident", id: "byc-crackdown-2025" }, { type: "actor", id: "byc" }] },
  { date: "2025-04", theme: "rights", title: "UN experts' statement on Balochistan", text: "Alleged torture, extrajudicial killings and violence against protesters; Pakistan rejects it.", sources: ["dawn-un-2025"], links: [{ type: "incident", id: "un-2025" }, { type: "actor", id: "un-wgeid" }] },
  { date: "2025-05-31", theme: "policy", title: "'Fitna al-Hindustan' designation", text: "State relabels Balochistan armed groups as India-backed.", sources: ["radio-fitna"], links: [{ type: "incident", id: "fitna-2025" }] },
  { date: "2025-08-06", theme: "rights", title: "HRCP 'Crisis of Trust' report", text: "Enforced disappearances named the most urgent concern; 'kill-and-dump' shift described.", sources: ["hrcp-2025-pr"], links: [{ type: "incident", id: "hrcp-2025" }, { type: "actor", id: "hrcp" }] },
  { date: "2025-08", theme: "policy", title: "US designates BLA as FTO", text: "Majeed Brigade listed as an alias; Pakistan welcomes it.", sources: ["fedreg-bla"], links: [{ type: "incident", id: "us-fto-2025" }] },
  { date: "2026-09", theme: "rights", title: "UN experts on student's death after alleged disappearance", text: "Experts describe a pattern of disappearances and extrajudicial killings.", sources: ["jurist-un-2026"], links: [{ type: "incident", id: "un-2026" }] }
);

Object.assign(IB.data.timelineThemes, {
  conflict: { label: "Armed violence",        color: "#8a8f7a" },
  rights:   { label: "Human rights & accountability", color: "#d9534f" }
});
