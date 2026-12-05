import { Link } from "react-router-dom";
import { useFeaturedDupes } from "@/hooks/api/useDupes";
import Mascot from "./Mascot";
import HeroSearch from "./HeroSearch";
import { HERO_GREETING } from "./mascot.config";
import { formatPrice, inr, productLabel, rupees, type Priced } from "./price";

// A real receipt from today's top featured dupe. Hidden until the data arrives,
// so the hero never shows invented numbers.
function Receipt() {
  const { data } = useFeaturedDupes(1);
  const d = data?.[0];
  if (!d) return null;

  const original = d.original as typeof d.original & Priced;
  const dupe = d.dupe as typeof d.dupe & Priced;
  const a = inr(original);
  const b = inr(dupe);
  const kept = a != null && b != null && a > b ? a - b : null;

  return (
    <Link
      to={`/dupe/${d.id}`}
      className="cf-receipt group block w-[17rem] border-2 border-[var(--cf-ink)] bg-white p-4 text-[13px] text-[var(--cf-ink)]"
    >
      <p className="flex justify-between text-xs font-bold">
        <span>today's catch</span>
        <span className="text-[var(--cf-pink-text)]">{d.similarityScore}% formula match</span>
      </p>
      <div className="mt-3 flex justify-between gap-3">
        <span className="min-w-0 truncate">{productLabel(original.brand, original.name)}</span>
        <span className="shrink-0 tabular-nums line-through decoration-[var(--cf-pink)] decoration-2">{formatPrice(original)}</span>
      </div>
      <div className="mt-1 flex justify-between gap-3 font-bold">
        <span className="min-w-0 truncate">{productLabel(dupe.brand, dupe.name)}</span>
        <span className="shrink-0 tabular-nums">{formatPrice(dupe)}</span>
      </div>
      <div className="my-3 border-t-2 border-dashed border-[var(--cf-ink)]" />
      <p className="flex items-baseline justify-between">
        <span className="font-semibold">you keep</span>
        <span className="cf-display text-2xl text-[var(--cf-pink-text)] tabular-nums">
          {kept != null ? rupees(kept) : `${d.savingsPercent}%`}
        </span>
      </p>
      <p className="mt-2 text-xs font-semibold underline decoration-2 underline-offset-4 group-hover:text-[var(--cf-pink-text)]">
        see why they match
      </p>
    </Link>
  );
}

const CaseHero = () => (
  <section className="relative overflow-hidden border-b-2 border-[var(--cf-ink)]">
    <div className="container grid items-center gap-10 px-4 pb-14 pt-10 md:px-6 lg:grid-cols-[1.15fr_1fr] lg:pb-16 lg:pt-14">
      <div>
        <h1 className="cf-display text-[clamp(3.4rem,9vw,7.5rem)] leading-[0.86]">
          too smart
          <span className="block text-[var(--cf-pink)]">to be sold.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-[var(--cf-ink)]">
          Luxury look, half the price. Tell us the product you love and we'll find the cheaper one with the same formula inside.
        </p>
        <div className="mt-8">
          <HeroSearch />
        </div>
      </div>

      {/* mascot + receipt */}
      <div className="relative mx-auto flex w-full max-w-md flex-col items-center lg:max-w-none lg:items-end lg:pb-6">
        <div className="cf-bubble relative z-10 mb-2 max-w-[16rem] self-end border-2 border-[var(--cf-ink)] bg-white px-4 py-3 text-sm font-semibold leading-snug">
          {HERO_GREETING}
        </div>
        <Mascot className="w-[15rem] sm:w-[18rem] lg:mr-4 lg:w-[20rem]" />
        <div className="relative z-10 mt-[-2.5rem] self-start lg:absolute lg:bottom-0 lg:left-0 lg:mt-0">
          <Receipt />
        </div>
      </div>
    </div>
  </section>
);

export default CaseHero;
