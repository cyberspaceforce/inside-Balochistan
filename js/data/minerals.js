/** Mineral categories with a distinct, colour-blind-aware marker colour each. */
window.IB = window.IB || {};
IB.data = IB.data || {};

IB.data.minerals = [
  { id: "copper",    label: "Copper",    color: "#e0703a", note: "Often found with gold in porphyry deposits (e.g. Chagai belt)." },
  { id: "gold",      label: "Gold",      color: "#f5c542", note: "Typically a by-product of copper–gold porphyry systems in Balochistan." },
  { id: "coal",      label: "Coal",      color: "#9aa3ad", note: "Mined mostly from underground workings in central and north-eastern districts." },
  { id: "chromite",  label: "Chromite",  color: "#3fb68b", note: "Associated with ophiolite belts (e.g. Muslim Bagh, Zhob)." },
  { id: "iron",      label: "Iron Ore",  color: "#c2413a", note: "Deposits reported in western Chagai." },
  { id: "marble",    label: "Marble & Onyx", color: "#e9e4d8", note: "Dimension stone, including onyx from Chagai." },
  { id: "limestone", label: "Limestone", color: "#8fb3d9", note: "Widely distributed; feedstock for cement." },
  { id: "barite",    label: "Barite",    color: "#b07cdb", note: "Used in drilling fluids; deposits reported around Khuzdar and Lasbela." },
  { id: "leadzinc",  label: "Lead–Zinc", color: "#4fa3a5", note: "Sediment-hosted deposits reported in Lasbela/Khuzdar." },
  { id: "other",     label: "Other",     color: "#6b7280", note: "Other documented mineral occurrences." }
];

IB.data.mineralById = Object.fromEntries(IB.data.minerals.map(m => [m.id, m]));
