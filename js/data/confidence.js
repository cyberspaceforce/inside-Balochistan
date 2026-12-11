/**
 * Source-confidence levels. Every record and field in the platform points at one of these.
 * Order matters: it is the order used in legends and charts.
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.confidence = [
  { id: "verified",    label: "Verified",            color: "#3fb68b", description: "Checked against a primary source; verification date recorded." },
  { id: "government",  label: "Government-reported", color: "#4f8cff", description: "Stated in an official federal or provincial publication." },
  { id: "company",     label: "Company-reported",    color: "#a77bff", description: "Stated by the operating company (filings, reports, press releases)." },
  { id: "independent", label: "Independent research", color: "#2bb3c0", description: "Academic papers or reputable independent reporting." },
  { id: "unverified",  label: "Unverified",          color: "#e0a458", description: "Prototype entry or unconfirmed report. Not yet checked against a source." },
  { id: "unavailable", label: "Unavailable",         color: "#6b7280", description: "No public information located for this field." }
];

IB.data.confidenceById = Object.fromEntries(IB.data.confidence.map(c => [c.id, c]));
