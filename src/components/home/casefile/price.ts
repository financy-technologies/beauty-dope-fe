// Product prices arrive either as INR or USD (with an optional INR normalisation).
export type Priced = { price: number; normalizedPriceInr?: number; currency?: string };

export function inr(p: Priced): number | null {
  if (p.currency === "USD") return p.normalizedPriceInr ?? null;
  return p.normalizedPriceInr ?? p.price;
}

export function formatPrice(p: Priced): string {
  if (p.currency === "USD" && p.normalizedPriceInr == null) return `$${p.price.toLocaleString()}`;
  return `₹${Math.round(inr(p) ?? p.price).toLocaleString("en-IN")}`;
}

// "Biluma" + "Biluma Radiance Serum" → "Biluma Radiance Serum"
export function productLabel(brand: string, name: string): string {
  return name.toLowerCase().startsWith(brand.toLowerCase()) ? name : `${brand} ${name}`;
}

export function rupees(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}
