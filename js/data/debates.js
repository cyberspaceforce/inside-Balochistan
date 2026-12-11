/**
 * Contested questions. Each records the positions found in sources, attributed to whoever holds
 * them, without the platform taking sides. `open` lists questions the sources don't yet settle,
 * as a research agenda.
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.debates = [
  {
    id: "control",
    question: "Who controls Balochistan's minerals: the province or the centre?",
    context: "Since the 18th Amendment, provinces have held authority over their natural resources. The Balochistan Mines & Minerals Act 2025 created a Minerals Investment Facilitation Authority (MIFA) that operates under the federal SIFC.",
    positions: [
      { holder: "Critics: opposition parties, analysts, former senator Lashkari Raisani", stance: "The Act violates the spirit of the 18th Amendment. MIFA can direct provincial departments, the Act overrides other provincial mining laws, and it passed with little debate.", sources: ["dawn-mines-act-analysis", "diplomat-mines-act", "dawn-raisani", "dawn-centres-shadow"] },
      { holder: "Provincial Mines & Minerals officials", stance: "Mines and minerals have always been a provincial subject. The Act regularises the sector and does not transfer ownership.", sources: ["dawn-mines-act-analysis"] },
      { holder: "Industry association voices (as quoted)", stance: "Conditional: welcome it if it addresses public grievances, otherwise challenge it. Ordinary people are unlikely to benefit.", sources: ["dawn-mines-act-analysis"] }
    ],
    open: [
      "What is the current status of the constitutional petition against the Act?",
      "Have tenders or allotments gone ahead under the Act, and who received them?",
      "How are MIFA's decisions recorded, and are they published?"
    ]
  },
  {
    id: "benefit",
    question: "Who benefits from Reko Diq and Saindak?",
    context: "Reko Diq is reported as 50% Barrick, 25% federal SOEs and 25% Balochistan (15% funded, 10% free-carried). Saindak's 2022 terms raised the federal company's profit share to 53% and the provincial royalty to 6.5%.",
    positions: [
      { holder: "Barrick (company)", stance: "Balochistan receives dividends, royalties and other benefits from its 25% share without contributing to costs on the free-carried portion.", sources: ["barrick-rd"] },
      { holder: "Federal government / press reporting on Saindak", stance: "The revised terms improve Pakistan's share of profit and the province's royalty.", sources: ["et-saindak-2022"] },
      { holder: "Rights groups", stance: "Concerns about militarisation of the project area, the security forces' record, and whether local communities share in the benefits.", sources: ["rid-rd"] }
    ],
    open: [
      "What royalties and dividends have actually been paid to Balochistan, by year?",
      "How much local employment and procurement do the mines generate, and is it audited?",
      "Saindak's ownership split differs between sources (2011: 50/35/15; 2022: profit split 53:47). What are the current legal terms?"
    ]
  },
  {
    id: "military-economy",
    question: "What role does the military play in the extraction economy?",
    context: "The record includes the FWO, a military engineering body with commercial operations, the civil-military SIFC, the army's public security guarantees to investors, and its role in reopening Chamalang.",
    positions: [
      { holder: "Military spokesperson (2019)", stance: "FWO would take part only on equal terms with competitors and only if the project is viable.", sources: ["reuters-fwo-2019"] },
      { holder: "Army chief (2025)", stance: "Security forces will protect investors, and investment is secured through the SIFC.", sources: ["dawn-army-pledge"] },
      { holder: "Critics and think tanks", stance: "Civil-military bodies without parliamentary oversight are shaping resource policy, and the security-led approach raises risks for communities and the projects themselves.", sources: ["dawn-mining-bill-autonomy", "lowy-rd", "rid-rd"] }
    ],
    open: [
      "Does FWO currently hold any mining leases or contracts in Balochistan? (The 2019 reporting has not been updated.)",
      "Who funds and commands the security forces at mine sites, and under what agreements?",
      "How did the army-brokered Chamalang arrangement share revenue between the tribes, the state and the security force?"
    ]
  },
  {
    id: "foreign",
    question: "On what terms do foreign operators extract minerals?",
    context: "Chinese state-owned MCC has operated Saindak under successive lease extensions and leads the Duddar venture. A Canadian company, Barrick, is the operator at Reko Diq.",
    positions: [
      { holder: "Supporters (government statements, press)", stance: "Foreign capital and expertise bring mines into production that the state could not develop alone.", sources: ["dawn-duddar-2019", "et-saindak-2022"] },
      { holder: "Critics (rights groups, nationalist politicians)", stance: "Repeated extensions and opaque terms leave too little value in the province.", sources: ["rid-rd", "dawn-raisani"] }
    ],
    open: [
      "Are the Saindak and Duddar agreements public? If not, can they be obtained by right-to-information request?",
      "Duddar's shareholders differ by source (MCC 51% with either Hunan Nonferrous 49%, or two Hunan entities 34% and 15%). Which is current?"
    ]
  }
];
