/**
 * Province-level facts for the homepage and discovery cards.
 * Each fact names its source type and carries a confidence level. Figures are widely cited
 * but have not been re-checked for this prototype, so they are marked unverified.
 */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.facts = {
  headline: [
    { value: "~347,190 km²", label: "Land area", source: "Government of Balochistan / PBS", confidence: "unverified" },
    { value: "~14.9 M",      label: "Population (2023)", source: "Pakistan Bureau of Statistics, 2023 Census", confidence: "unverified" },
    { value: "~770 km",      label: "Coastline", source: "To be cited", confidence: "unverified" }
  ]
};
