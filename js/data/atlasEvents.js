/**
 * Atlas events (seed). Researched records are merged in by the build step; see README.
 * Sources referenced here already exist in sources.js / conflict.js.
 */
window.IB = window.IB || {};
IB.data.atlas.events.push(
  { id: "noshki-2024", date: "2024-04", district: "nushki", category: "armed-group", actor: "unknown",
    attribution: "Officials linked it to armed groups; no claim recorded here",
    title: "Passengers offloaded and shot near Noshki",
    text: "Nine passengers were taken off a bus after ID checks and shot, according to officials.",
    killed: 9, toll: "Officials: 9 killed", conflicts: [], sources: ["dawn-musakhail"] },
  { id: "musakhail-2024", date: "2024-08-26", district: "musakhel", category: "armed-group", actor: "bla",
    attribution: "Claimed by BLA", group: "2024-08-26-operation-herof",
    title: "Musakhail highway killings",
    text: "Gunmen blocked the highway, checked identity cards and shot travellers identified as being from Punjab. The BLA said it targeted military personnel in civilian clothes; officials said the dead were travellers and drivers.",
    killed: 23, toll: "Officials: 23 killed", conflicts: ["Reports differ on vehicles burned (12 vs 35)."], sources: ["dawn-musakhail", "dawn-aug24-attacks"] },
  { id: "jaffar-2025", date: "2025-03-11", district: "kachhi", category: "armed-group", actor: "bla",
    attribution: "Claimed by BLA",
    title: "Jaffar Express hijacking (Bolan)",
    text: "The BLA hijacked the Quetta–Peshawar train. After a roughly 30-hour siege the military said all attackers were killed and more than 300 passengers rescued.",
    killed: 26, toll: "ISPR: 26 hostages/personnel killed (later figure 31); 33 attackers killed",
    conflicts: ["ISPR figures of 26 and 31 are not reconciled.", "BLA claimed it killed 50 more captives; not independently verified."],
    sources: ["aj-jaffar", "dawn-jaffar-end", "dawn-ispr-india"] },
  { id: "byc-sitin-2025", date: "2025-03-21", district: "quetta", category: "state-alleged", actor: "police",
    attribution: "BYC says protesters were killed when police dispersed the sit-in",
    title: "Deaths at dispersed BYC sit-in, Quetta",
    text: "Police broke up a BYC sit-in and detained its leadership. BYC said three people were killed.",
    killed: 3, toll: "BYC: 3 killed (not independently confirmed in sources reviewed)",
    conflicts: ["Death toll is BYC's claim."], sources: ["amnesty-byc-2025", "jurist-byc-2025-07"] }
);
