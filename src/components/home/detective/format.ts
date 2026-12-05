// Shared price/image helpers for the homepage cards.
export type Priced = { price: number; normalizedPriceInr?: number; currency?: string };
export const price = (p: Priced) =>
  p.currency === "USD" && p.normalizedPriceInr == null
    ? `$${p.price.toLocaleString()}`
    : `₹${Math.round(p.normalizedPriceInr ?? p.price).toLocaleString("en-IN")}`;
// Product names in the data often already start with the brand ("Mamaearth Rice Water…"),
// so printing brand + name showed the brand twice.
const startsWithBrand = (brand: string, name: string) =>
  !!brand && name.trim().toLowerCase().startsWith(brand.trim().toLowerCase());
/** Full label with the brand exactly once: "Mamaearth Rice Water Serum". */
export const productLabel = (brand: string, name: string) =>
  startsWithBrand(brand, name) ? name.trim() : `${brand} ${name}`.trim();
/** Name without a leading brand, for places that already show the brand on its own line. */
export const nameWithoutBrand = (brand: string, name: string) => {
  if (!startsWithBrand(brand, name)) return name.trim();
  const rest = name.trim().slice(brand.trim().length).replace(/^[\s:|–—-]+/, "");
  return rest || name.trim();
};

export const fallbackImg = (e: React.SyntheticEvent<HTMLImageElement>) => {
  if (!e.currentTarget.src.endsWith("/placeholder.svg")) e.currentTarget.src = "/placeholder.svg";
};
