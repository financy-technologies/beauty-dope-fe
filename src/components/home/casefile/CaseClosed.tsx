import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useFeaturedDupes } from "@/hooks/api/useDupes";
import type { DupeWithProducts } from "@/types/api";
import { formatPrice, type Priced } from "./price";

type Featured = DupeWithProducts & { sharedActives?: string[] };

const toPlaceholder = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget;
  if (!img.src.endsWith("/placeholder.svg")) img.src = "/placeholder.svg";
};

function CaseCard({ d, n }: { d: Featured; n: number }) {
  const original = d.original as typeof d.original & Priced;
  const dupe = d.dupe as typeof d.dupe & Priced;
  const actives = (d.sharedActives ?? []).slice(0, 3).map((a) => a.replace(/-/g, " "));

  return (
    <Link to={`/dupe/${d.id}`} className="group flex flex-col border-2 border-[var(--cf-ink)] bg-white hover:border-[var(--cf-pink)]">
      <div className="relative grid grid-cols-2 border-b-2 border-[var(--cf-ink)] group-hover:border-[var(--cf-pink)]">
        <img src={original.image || "/placeholder.svg"} alt={`${original.brand} ${original.name}`} loading="lazy" onError={toPlaceholder} className="aspect-square w-full object-contain p-3" />
        <img src={dupe.image || "/placeholder.svg"} alt={`${dupe.brand} ${dupe.name}`} loading="lazy" onError={toPlaceholder} className="aspect-square w-full border-l-2 border-dashed border-[var(--cf-line-strong)] object-contain p-3" />
        <span className="absolute left-0 top-0 bg-[var(--cf-ink)] px-2 py-1 text-[11px] font-bold text-white">case #{String(n).padStart(2, "0")}</span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm font-bold text-[var(--cf-pink-text)]">
          {d.similarityScore}% formula match{d.savingsPercent > 0 && <span className="text-[var(--cf-ink)]"> · save {d.savingsPercent}%</span>}
        </p>

        <div className="mt-3 flex items-start justify-between gap-3 text-sm">
          <span className="min-w-0">
            <span className="block text-xs text-[var(--cf-ink-soft)]">{original.brand}</span>
            <span className="line-clamp-2">{original.name}</span>
          </span>
          <span className="shrink-0 tabular-nums text-[var(--cf-ink-soft)] line-through">{formatPrice(original)}</span>
        </div>
        <div className="mt-3 flex items-start justify-between gap-3 text-sm">
          <span className="min-w-0">
            <span className="block text-xs text-[var(--cf-ink-soft)]">{dupe.brand}</span>
            <span className="line-clamp-2 font-semibold">{dupe.name}</span>
          </span>
          <span className="shrink-0 font-bold tabular-nums">{formatPrice(dupe)}</span>
        </div>

        {actives.length > 0 && (
          <p className="mt-auto pt-4 text-xs text-[var(--cf-ink-soft)]">
            both have <span className="font-semibold capitalize text-[var(--cf-ink)]">{actives.join(", ")}</span>
          </p>
        )}
      </div>
    </Link>
  );
}

const CaseClosed = () => {
  const { data, isLoading, error } = useFeaturedDupes(4);

  return (
    <section>
      <div className="container px-4 py-16 md:px-6 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="cf-display text-[clamp(2.6rem,6vw,4.8rem)] leading-none">case closed.</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed">
              This week's most-wanted dupes. Checked against the ingredient list, then grilled by the community.
            </p>
          </div>
          <Link to="/browse" className="inline-flex items-center gap-2 text-base font-bold underline decoration-[var(--cf-pink)] decoration-2 underline-offset-4 hover:text-[var(--cf-pink-text)]">
            All dupes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading &&
            [0, 1, 2, 3].map((i) => <div key={i} className="aspect-[3/4] animate-pulse border-2 border-[var(--cf-line)] bg-[var(--cf-pink-tint)]" />)}
          {error && <p className="col-span-full">Couldn't load this week's picks. Give it another go in a minute.</p>}
          {(data as Featured[] | undefined)?.map((d, i) => <CaseCard key={d.id} d={d} n={i + 1} />)}
        </div>
      </div>
    </section>
  );
};

export default CaseClosed;
