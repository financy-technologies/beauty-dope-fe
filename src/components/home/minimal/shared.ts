import type { DupeWithProducts } from "@/types/api";

export type Priced = { price: number; normalizedPriceInr?: number; currency?: string };
export type Featured = DupeWithProducts & { sharedActives?: string[]; dupeLabel?: string };

export const price = (p: Priced) =>
  p.currency === "USD" && p.normalizedPriceInr == null
    ? `$${p.price.toLocaleString()}`
    : `₹${Math.round(p.normalizedPriceInr ?? p.price).toLocaleString("en-IN")}`;

// "Biluma" + "Biluma Radiance Serum" → "Biluma Radiance Serum"
export const label = (brand: string, name: string) =>
  name.toLowerCase().startsWith(brand.toLowerCase()) ? name : `${brand} ${name}`;

export const toPlaceholder = (e: React.SyntheticEvent<HTMLImageElement>) => {
  if (!e.currentTarget.src.endsWith("/placeholder.svg")) e.currentTarget.src = "/placeholder.svg";
};

