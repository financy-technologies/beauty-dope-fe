import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { ArrowUpRight, Star } from "lucide-react";
import { api } from "@/integrations/api/client";
import { useFeaturedDupes } from "@/hooks/api/useDupes";
import { useCategories } from "@/hooks/api/useCategories";
import { useProducts } from "@/hooks/api/useProducts";
import type { ReviewWithProfile } from "@/hooks/api/useReviews";
import { label, price, toPlaceholder, type Featured, type Priced } from "./shared";

/* ── Departments ─────────────────────────────────────────────────────────────── */
export function Departments() {
  const { data } = useCategories();
  return (
    <section className="mx-auto max-w-[1320px] px-4 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-medium tracking-[-0.04em]">Our departments</h2>
        <Link to="/browse" className="border-b border-[var(--m-ink)] pb-0.5 text-sm font-medium hover:border-[var(--m-teal)] hover:text-[var(--m-teal)]">Browse everything</Link>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {(data ?? []).map((c) => (
          <Link key={c.id} to={`/browse?category=${c.slug}`} className="group block bg-white">
            <span className="block aspect-[4/5] overflow-hidden bg-[var(--m-mist)]">
              {c.image_url && <img src={c.image_url} alt={c.name} loading="lazy" className="h-full w-full object-cover" />}
            </span>
            <span className="flex items-start justify-between gap-4 p-6">
              <span>
                <span className="block text-2xl font-medium capitalize">{c.name}</span>
                <span className="mt-1 block text-sm text-[var(--m-muted)]">
                  {c.subcategories.slice(0, 3).join(", ").replace(/-/g, " ")}
                  {c.subcategories.length > 3 && ` and ${c.subcategories.length - 3} more`}
                </span>
              </span>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--m-ink)] transition-colors group-hover:bg-[var(--m-deep)] group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ── Most-loved products ─────────────────────────────────────────────────────── */
export function MostLoved() {
  const { data } = useProducts({ limit: 8 });
  return (
    <section className="mx-auto max-w-[1320px] px-4 py-24 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-medium tracking-[-0.04em]">Most-loved products</h2>
          <p className="mt-2 max-w-md text-base text-[var(--m-muted)]">Full ingredient breakdowns and matched dupes for each one.</p>
        </div>
        <Link to="/browse?mode=products" className="border-b border-[var(--m-ink)] pb-0.5 text-sm font-medium hover:border-[var(--m-teal)] hover:text-[var(--m-teal)]">Browse all products</Link>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {(data ?? []).map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} className="group flex flex-col bg-white p-5">
            <span className="text-xs capitalize text-[var(--m-muted)]">{p.category}</span>
            <span className="mt-3 block aspect-square">
              <img src={p.imageUrl || "/placeholder.svg"} onError={toPlaceholder} alt={p.name} loading="lazy" className="h-full w-full object-contain" />
            </span>
            <span className="mt-4 block text-xs text-[var(--m-muted)]">{p.brand}</span>
            <span className="mt-1 line-clamp-2 flex-1 text-sm">{p.name}</span>
            <span className="mt-4 flex items-center justify-between">
              <span className="text-base font-medium">{price(p as unknown as Priced)}</span>
              <span className="text-sm text-[var(--m-teal-dark)] group-hover:underline">See dupes</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ── This week's dupes ───────────────────────────────────────────────────────── */
export function WeeklyDupes() {
  const { data } = useFeaturedDupes(4);
  const list = (data ?? []) as Featured[];
  return (
    <section className="mx-auto max-w-[1320px] px-4 md:px-6">
      <div className="relative overflow-hidden bg-[var(--m-mist)] px-6 py-12 md:px-12">
        <p aria-hidden="true" className="pointer-events-none absolute -top-4 left-0 right-0 select-none text-center text-[clamp(4.5rem,13vw,11rem)] font-medium leading-none tracking-[-0.05em] text-[var(--m-teal-light)]">
          BEST MATCHES
        </p>
        <div className="relative flex flex-wrap items-end justify-between gap-4 pt-[clamp(2rem,6vw,5rem)]">
          <div>
            <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-medium tracking-[-0.04em]">This week's dupes</h2>
            <p className="mt-2 max-w-md text-base text-[var(--m-muted)]">Checked against the ingredient list and rated by the community.</p>
          </div>
          <Link to="/browse" className="border-b border-[var(--m-ink)] pb-0.5 text-sm font-medium hover:border-[var(--m-teal)] hover:text-[var(--m-teal)]">View all dupes</Link>
        </div>

        <div className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((d, i) => {
            const o = d.original as typeof d.original & Priced;
            const du = d.dupe as typeof d.dupe & Priced;
            const tag = d.dupeLabel === "exact-match" ? "Exact match" : d.dupeLabel === "close-dupe" ? "Close dupe" : `${d.similarityScore}% match`;
            return (
              <Link key={d.id} to={`/dupe/${d.id}`} className="group flex flex-col bg-white">
                <span className="flex items-center justify-between px-5 pt-5 text-xs">
                  <span className="font-medium">Pick {String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[var(--m-teal-dark)]">{tag}</span>
                </span>
                <span className="grid aspect-[4/3] grid-cols-2 gap-2 px-5 pt-4">
                  <img src={o.image || "/placeholder.svg"} onError={toPlaceholder} alt={label(o.brand, o.name)} className="h-full w-full object-contain" />
                  <img src={du.image || "/placeholder.svg"} onError={toPlaceholder} alt={label(du.brand, du.name)} className="h-full w-full object-contain" />
                </span>
                <span className="mt-4 flex flex-1 flex-col gap-3 border-t border-[var(--m-line)] p-5 text-sm">
                  <span className="flex justify-between gap-3">
                    <span className="min-w-0 truncate text-[var(--m-muted)]">{label(o.brand, o.name)}</span>
                    <span className="shrink-0 text-[var(--m-muted)] line-through">{price(o)}</span>
                  </span>
                  <span className="flex justify-between gap-3">
                    <span className="min-w-0 truncate font-medium">{label(du.brand, du.name)}</span>
                    <span className="shrink-0 font-medium">{price(du)}</span>
                  </span>
                  {d.savingsPercent > 0 && <span className="mt-auto text-sm font-medium text-[var(--m-terra-dark)]">Save {d.savingsPercent}%</span>}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ── What people said: real reviews left on this week's matches ───────────────── */
export function Voices() {
  const { data } = useFeaturedDupes(4);
  const list = (data ?? []) as Featured[];
  const results = useQueries({
    queries: list.map((d) => ({
      queryKey: ["reviews", d.id],
      queryFn: (): Promise<ReviewWithProfile[]> => api.get(`/reviews?dupeId=${d.id}`),
    })),
  });

  const reviews = results
    .flatMap((r, i) => (r.data ?? []).map((rev) => ({ rev, dupe: list[i] })))
    .filter(({ rev }) => rev.comment && rev.comment.trim().length > 20)
    .slice(0, 3);

  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1320px] px-4 py-24 md:px-6">
      <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-medium tracking-[-0.04em]">What people said</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {reviews.map(({ rev, dupe }) => {
          const name = rev.user.profile?.displayName || rev.user.displayName || "Skinevora member";
          return (
            <figure key={rev.id} className="flex flex-col bg-white p-7">
              <div className="flex gap-0.5" aria-label={`${rev.rating} out of 5`}>
                {Array.from({ length: 5 }, (_, k) => (
                  <Star key={k} className={`h-4 w-4 ${k < rev.rating ? "fill-[var(--m-teal)] text-[var(--m-teal)]" : "text-[var(--m-line-strong)]"}`} />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-base leading-relaxed">“{rev.comment}”</blockquote>
              <figcaption className="mt-6 text-sm">
                <span className="font-medium">{name}</span>
                <span className="block text-[var(--m-muted)]">on {label(dupe.dupe.brand, dupe.dupe.name)}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
