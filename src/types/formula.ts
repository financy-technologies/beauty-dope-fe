// Mirrors beauty-dope-be/src/formula/types.ts (7 Dec 2026). The product detail endpoint returns
// `formula`; the dupe detail endpoint returns `formula` on each side plus `comparison`.
export type Basis = "label-percent" | "brand-states" | "list-position" | "ingredient-rule";
export type AmountLevel = "high" | "effective" | "low" | "trace" | "unknown";
export interface Source { title: string; url: string }

export interface ActiveFinding {
  id: string;
  family: string;
  label: string;
  matched: string[];
  position: number;
  amount: AmountLevel;
  amountNote: string;
  amountBasis: Basis;
  formNotes: string[];
  percentCaveat?: string;
  sources: Source[];
}
export interface CanDo { concern: string; label: string; strength: "likely" | "some" | "unlikely"; because: string[] }
export interface WatchOut { id: string; severity: "high" | "medium" | "low"; title: string; detail: string; ingredients: string[]; who?: string; sources?: Source[] }
export interface Interaction { id: string; kind: "helps" | "conflicts" | "fine"; title: string; detail: string; ingredients: string[] }
export interface SunProtection {
  filters: { name: string; kind: "mineral" | "chemical"; covers: ("UVB" | "UVA2" | "UVA1")[]; note?: string }[];
  uvb: boolean;
  uva: "broad" | "partial" | "none";
  claimedSpf: string | null;
  claimedPa: string | null;
  notes: string[];
}
export interface Attribute { id: string; label: string; value: "yes" | "no" | "unclear"; basis: Basis; detail: string; ingredients?: string[] }
export interface Claim { id: string; label: string; status: "certified" | "brand-says" | "not-claimed"; detail: string; certifier?: string; scope?: "product" | "brand"; sourceUrl?: string }

export interface FormulaAnalysis {
  version: number;
  productType: string;
  leaveOn: boolean;
  ingredientCount: number;
  confidence: "good" | "fair" | "low";
  confidenceNote: string;
  summary: string;
  actives: ActiveFinding[];
  canDo: CanDo[];
  watchOuts: WatchOut[];
  interactions: Interaction[];
  formulation: string[];
  sun: SunProtection | null;
  attributes: Attribute[];
  claims: Claim[];
}

export interface UnitPrice { unit: "ml" | "g" | "piece"; perUnit: number; quantity: number }

export interface FormulaComparison {
  sameJobDifferentForm: { family: string; a: string; b: string; note: string }[];
  shared: { label: string; a: string; b: string }[];
  onlyInA: string[];
  onlyInB: string[];
  canDo: { label: string; a: string; b: string }[];
  watchOnlyInA: string[];
  watchOnlyInB: string[];
  attributes: { label: string; a: string; b: string }[];
  sun: { a: string; b: string } | null;
  price: { a: UnitPrice | null; b: UnitPrice | null; savingsPercent: number | null; basis: "per-unit" | "pack" | null };
  verdict: string;
}
