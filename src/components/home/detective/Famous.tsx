import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { api } from "@/integrations/api/client";
import { activeLabel, fallbackImg, nameWithoutBrand, price, type Priced } from "./format";

// "Famous products, read properly" (7 Dec 2026): replaces the dupes ⇄ most-loved switch.
// Well-known products everyone has heard of, shown by what is actually inside them.
// Hand-picked ids from the product database; edit this list to change the shelf.
const FAMOUS_IDS = [
  "6193bd91-8907-4be1-b2e4-0c84d99fcfb9", // The Ordinary AHA 30% + BHA 2% Peeling Solution
  "50d3cfcb-0c6b-4431-b94a-f73dde82fdd3", // Minimalist 0.3% Ceramide Barrier Repair
  "a5a1620c-0e99-4bb2-bff7-dd64b0574781", // CeraVe Blemish Control Gel
  "5f4a1eb0-927c-4efa-86c5-c5e20090f2ee", // Cetaphil BHR Brightening Night Comfort Cream
  "a0b76762-227c-4705-9a80-7e36d51cbe25", // La Roche-Posay Anthelios UVMUNE400 Oil Control
  "0d1cf87e-513d-4565-9296-3d6a37beac09", // Paula's Choice Boost 10% Niacinamide Booster
  "e89f05f8-472f-4eff-8123-268aa6370fa9", // Olay 7in1 Serum
  "10c071d1-9fb7-4849-b413-57837afd51cf", // Foxtale 0.15% Encapsulated Retinol Night Serum
];

export type FamousProduct = Priced & {
  id: string;
  name: string;
  brand: string;
  imageUrl?: string;
  category?: string;
  subcategory?: string;
  size?: string;
  ingredients?: string | string[];
  parsedIngredients?: { cleanName: string; canonicalName?: string; position: number }[];
  ingredientBreakdown?: {
    tokenCount?: number;
    actives?: string[];
    humectants?: string[];
    emollients?: string[];
    preservatives?: string[];
    activesInTopFive?: number;
    comedogenicCount?: number;
    hasFragrance?: boolean;
    hasAlcohol?: boolean;
    hasParaben?: boolean;
    avgSkinTypeScores?: Record<string, number>;
  };
};

export const ingredientList = (p: FamousProduct): string[] => {
  const raw = Array.isArray(p.ingredients) ? p.ingredients : String(p.ingredients ?? "").split(",");
  return raw.map((s) => String(s).replace(/\.$/, "").trim()).filter(Boolean);
};

/**
 * Price per ml / g / piece. More than half the catalogue has no `size`, so this also reads the
 * size from the product name ("… 30Ml Each - Pack Of 2", "… 87.5gm"). A multi-pack whose name
 * doesn't say the size is per item falls back to price per piece rather than guessing.
 * Returns null only when nothing can be read.
 */
const SIZE_RE = /(\d+(?:\.\d+)?)\s*(ml|gms?|grams?|g)\b/i;
export const unitPrice = (p: FamousProduct): { unit: "ml" | "g" | "piece"; value: string } | null => {
  const inr = p.normalizedPriceInr ?? p.price;
  if (!inr) return null;
  const name = String(p.name ?? "");
  const size = String(p.size ?? "");
  const packN = parseInt((name.match(/pack of\s*(\d+)/i) ?? size.match(/^(\d+)\s*pcs?\b/i) ?? [])[1] ?? "1", 10) || 1;
  const fmt = (n: number) => `₹${n >= 100 ? Math.round(n).toLocaleString("en-IN") : n.toFixed(1)}`;

  const fromSize = size.match(SIZE_RE);
  // kits like "87.5gm+72ml" have no single size, so they are skipped
  const isKit = /\d\s*(ml|g|gm)\s*\+/i.test(name);
  const fromName = (packN === 1 || /\beach\b/i.test(name)) && !isKit ? name.match(SIZE_RE) : null;
  const m = fromSize ?? fromName;
  if (m) {
    const qty = parseFloat(m[1]) * (fromSize ? 1 : packN);
    if (qty >= 1) return { unit: m[2].toLowerCase() === "ml" ? "ml" : "g", value: fmt(inr / qty) };
  }
  if (packN > 1) return { unit: "piece", value: fmt(inr / packN) };
  return null;
};

/** Short form for sentences: "₹19.1 per ml". */
export const perUnit = (p: FamousProduct): string | null => {
  const u = unitPrice(p);
  return u ? `${u.value} per ${u.unit}` : null;
};

// Shared with Browse (7 Dec 2026). Brand, name and price lines have fixed heights so the black
// rule above the spec rows lines up across a row, however long the product name is.
// `compact` drops the "first five" row for denser grids.
export function FamousCard({ p, compact = false }: { p: FamousProduct; compact?: boolean }) {
  const all = ingredientList(p);
  const actives = (p.ingredientBreakdown?.actives ?? []).map(activeLabel);
  const unit = unitPrice(p);
  const firstFive = all.slice(0, 5);
  return (
    <Link to={`/product/${p.id}`} className="group flex min-w-0 flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--dt-cobalt)]">
      <span className="sv-match truncate">{all.length} ingredients{actives.length ? ` · ${actives.length} ${actives.length === 1 ? "active" : "actives"}` : ""}</span>
      <span className="mt-1 flex h-44 items-center justify-center">
        <img src={p.imageUrl || "/placeholder.svg"} onError={fallbackImg} alt={p.name} loading="lazy" width={200} height={200} className="h-40 w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none" />
      </span>
      <span className="mt-3 block truncate text-xs font-medium text-ink/70">{p.brand}</span>
      <span className="mt-0.5 line-clamp-2 min-h-[2.75em] text-base font-semibold leading-snug tracking-[-0.01em] group-hover:underline group-hover:underline-offset-4">{nameWithoutBrand(p.brand, p.name)}</span>
      <span className="mt-1 truncate text-sm">
        <b className="font-semibold">{price(p)}</b>
        {p.size && <span className="text-ink/70"> · {p.size}</span>}
      </span>
      <dl className="sv-spec mt-4">
        <div><dt>Key ingredients</dt><dd>{actives.length ? actives.join(", ") : "No headline actives"}</dd></div>
        {!compact && <div><dt>First five on the label</dt><dd className="line-clamp-3">{firstFive.join(", ")}</dd></div>}
        {/* always present so every card has the same rows */}
        <div><dt>{unit ? `Price per ${unit.unit}` : "Price per ml"}</dt><dd className={unit ? undefined : "text-ink/55"}>{unit ? unit.value : "Pack size not listed"}</dd></div>
      </dl>
    </Link>
  );
}

const Famous = () => {
  const results = useQueries({
    queries: FAMOUS_IDS.map((id) => ({
      queryKey: ["famous-product", id],
      queryFn: () => api.get<FamousProduct>(`/products/${id}`),
      staleTime: 1000 * 60 * 30,
    })),
  });
  const products = results.map((r) => r.data).filter((p): p is FamousProduct => !!p && !!p.id);
  const loading = results.some((r) => r.isLoading);

  return (
    <section id="famous" className="sv-section mx-auto max-w-[88rem] scroll-mt-24 px-4 md:px-10">
      <div className="sv-rule flex flex-wrap items-end justify-between gap-6 pt-8">
        <div>
          <p className="dt-section-label">Famous products, read properly</p>
          <h2 className="sv-h2">what’s really inside.</h2>
          <p className="sv-intro">The products everyone talks about, judged by their ingredient list, not their packaging.</p>
        </div>
        <Link to="/browse?mode=products" className="inline-flex min-h-12 items-center gap-3 bg-[var(--dt-ink)] px-6 text-base font-semibold text-white transition-colors hover:bg-[var(--dt-cobalt)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-cobalt)]">
          Browse all products <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </Link>
      </div>

      <div className="sv-content grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {loading && products.length === 0
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} aria-hidden="true" className="space-y-3">
                <div className="h-3 w-1/2 bg-[var(--dt-band)]" />
                <div className="h-44 bg-[var(--dt-band)]" />
                <div className="h-4 w-3/4 bg-[var(--dt-band)]" />
                <div className="h-20 border-t-[1.5px] border-[var(--dt-ink)]" />
              </div>
            ))
          : products.map((p) => <FamousCard key={p.id} p={p} />)}
      </div>
    </section>
  );
};

export default Famous;
