import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Droplet, FlaskConical, Heart, Plus, ShieldCheck, Sparkles, Tag } from "lucide-react";
import { useProducts } from "@/hooks/api/useProducts";
import { useFeaturedDupes } from "@/hooks/api/useDupes";
import type { DupeWithProducts } from "@/types/api";
import { activeLabel, fallbackImg, nameWithoutBrand, price, type Priced } from "./format";
import { ScriptLabel } from "./Art";


/* ── What the label claims ──────────────────────────────────────────────────── */
const CLAIMS = [
  { claim: "Chemical-free", tag: "Means nothing", icon: Droplet, body: "Everything in the jar is a chemical — water included. The phrase tells you nothing about safety or results.", tips: ["Ignore the buzzword", "Check the actual ingredient list", "Look for what's in it, not what's 'free'"] },
  { claim: "Hypoallergenic", tag: "No legal standard", icon: ShieldCheck, body: "There's no legal test behind it. Any brand can print it on any product.", tips: ["Patch-test anyway", "Scan for fragrance and essential oils", "Trust the INCI list over the badge"] },
  { claim: "Clinically proven", tag: "Check the study", icon: FlaskConical, body: "Often a small, brand-funded study where a few dozen people said their skin 'felt' better.", tips: ["Ask: proven what?", "Ask: on how many people?", "Ask: who paid for it?"] },
  { claim: "Shrinks your pores", tag: "Overstated", icon: Sparkles, body: "Pore size is mostly genetic. Products can only make pores look smaller by keeping them clear.", tips: ["Look for salicylic acid", "Niacinamide helps with oil", "Skip anything promising 'permanent'"] },
  { claim: "Pricier means it works better", tag: "Not supported", icon: Tag, body: "You're paying for packaging, fragrance and ad budgets. Same actives at the same strength work the same.", tips: ["Compare the actives, not the price", "Check the concentration", "Choose the cheaper match"] },
];

export function BeautyMyths() {
  const [open, setOpen] = useState(0);
  return (
    <div className="grid gap-10 md:grid-cols-[0.85fr_1.15fr]">
      <div className="md:sticky md:top-24 md:self-start">
        <ScriptLabel>Reading the label</ScriptLabel>
        <h2 className="sv-h2">what the label claims.<br />what it actually means.</h2>
        <p className="sv-intro">
          Beauty marketing runs on words that sound scientific and mean very little. Here are five of the most common, and what they actually tell you.
        </p>

        <div className="sv-content max-w-xs">
          <a
            href="#how-we-read"
            className="flex min-h-12 w-full items-center justify-between gap-3 rounded bg-[var(--dt-teal)] px-6 text-base font-semibold text-white transition-colors hover:bg-[var(--dt-teal-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]"
          >
            See how we read a product <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </a>
          <Link to="/ingredient-analyzer" className="mt-1 inline-block rounded-sm py-3 text-sm font-semibold text-[var(--dt-ink)] underline decoration-ink/70 decoration-[1.5px] underline-offset-4 hover:text-[var(--dt-teal)] hover:decoration-[var(--dt-teal)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]">
            or fact-check an ingredient list yourself
          </Link>
        </div>
      </div>

      <ol className="sv-rule divide-y divide-[var(--dt-hair)]">
        {CLAIMS.map((c, i) => {
          const isOpen = open === i;
          return (
            <li key={c.claim} className={`transition-colors ${isOpen ? "bg-[var(--dt-band)] p-5" : "px-5 py-4"}`}>
              <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="flex min-h-12 w-full items-center gap-4 rounded-lg text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--dt-ink)]">
                {isOpen ? (
                  <span className="dt-serif w-6 shrink-0 text-center text-2xl">{i + 1}</span>
                ) : (
                  <c.icon aria-hidden="true" className="h-5 w-6 shrink-0 text-ink/80" />
                )}
                <span className="dt-serif min-w-0 flex-1 text-[1.7rem] leading-tight">“{c.claim}”</span>
                <span className="hidden bg-[var(--dt-band)] px-2 py-1 text-xs font-semibold text-[var(--dt-ink)] sm:inline">{c.tag}</span>
                <ArrowUpRight aria-hidden="true" className={`h-4 w-4 shrink-0 text-ink/70 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-90" : ""}`} />
              </button>
              {isOpen && (
                <div className="pl-10 sm:pr-8">
                  <p className="mt-3 text-sm leading-relaxed text-ink/80">{c.body}</p>
                  <ul className="mt-3 space-y-1 rounded bg-[var(--dt-teal)] px-4 py-3 text-sm font-medium text-white">
                    {c.tips.map((t) => (
                      <li key={t} className="flex items-center gap-2"><Plus aria-hidden="true" className="h-3 w-3" /> {t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ── Most-loved products ───────────────────────────────────────────────────── */
export function MostLoved() {
  const { data } = useProducts({ limit: 8 });
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="sv-h2">most-loved products</h2>
          <p className="sv-intro">Full ingredient breakdowns, Skinevora scores and ingredient-matched dupes, all in one place.</p>
        </div>
        <Link to="/browse?mode=products" className="inline-flex min-h-12 items-center gap-3 rounded bg-[var(--dt-teal)] px-6 text-base font-semibold text-white transition-colors hover:bg-[var(--dt-teal-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]">Browse all products <ArrowRight aria-hidden="true" className="h-5 w-5" /></Link>
      </div>

      <div className="sv-content grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-4">
        {(data ?? []).map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} className="group">
            <span className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium capitalize text-ink/70">{p.category}</span>
              <span />
            </span>
            <span className="relative mt-2 flex h-44 items-center justify-center">
              <img src={p.imageUrl || "/placeholder.svg"} onError={fallbackImg} alt={p.name} loading="lazy" width={300} height={300} className="h-40 w-full object-contain mix-blend-multiply transition-transform group-hover:-translate-y-1 motion-reduce:transition-none" />
            </span>
            <span className="sv-rule mt-3 block pt-3 text-xs font-medium text-ink/70">{p.brand}</span>
            <span className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug group-hover:underline group-hover:underline-offset-4">{nameWithoutBrand(p.brand, p.name)}</span>
            <span className="mt-1.5 block text-sm font-semibold">{price(p as unknown as Priced)}</span>
          </Link>
        ))}
      </div>

      <div className="sv-content text-center">
        <Link to="/ingredient-analyzer" className="inline-flex min-h-11 items-center gap-2 rounded bg-[var(--dt-teal)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--dt-teal-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]">
          <Sparkles aria-hidden="true" className="h-4 w-4" /> Analyse an ingredient list
        </Link>
      </div>
    </div>
  );
}

/* ── This week's dupes ──────────────────────────────────────────────────────── */
type Featured = DupeWithProducts & { dupeLabel?: string; sharedActives?: string[] };

export function WeeklyDupes() {
  const { data } = useFeaturedDupes(4);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="sv-h2">this week’s dupes.</h2>
          <p className="sv-intro">This week’s featured dupes: cheaper products checked against the original’s ingredient list and rated by the community.</p>
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" /> Brands can’t pay to be listed or ranked.
          </p>
        </div>
        <Link to="/browse" className="inline-flex min-h-12 items-center gap-3 rounded bg-[var(--dt-teal)] px-6 text-base font-semibold text-white transition-colors hover:bg-[var(--dt-teal-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]">View all dupes <ArrowRight aria-hidden="true" className="h-5 w-5" /></Link>
      </div>

      <div className="sv-content grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {((data ?? []) as Featured[]).map((d) => {
          const o = d.original as typeof d.original & Priced;
          const du = d.dupe as typeof d.dupe & Priced;
          const actives = (d.sharedActives ?? []).map(activeLabel);
          return (
            <Link key={d.id} to={`/dupe/${d.id}`} className="group flex min-w-0 flex-col">
              <span className="flex items-center justify-between gap-3">
                <span className="sv-match">{d.similarityScore}% ingredient match</span>
                <Heart aria-hidden="true" className="h-4 w-4 shrink-0 text-ink/60" />
              </span>
              <span className="mt-2 flex h-48 items-center justify-center">
                <img src={du.image || "/placeholder.svg"} onError={fallbackImg} alt={du.name} loading="lazy" width={200} height={200} className="h-44 w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none" />
              </span>
              <span className="mt-3 flex flex-wrap gap-1.5">
                <span className={`px-1.5 py-0.5 text-xs font-semibold ${d.dupeLabel === "close-dupe" ? "bg-[var(--dt-dupe-soft)] text-[var(--dt-dupe-deep)]" : "bg-[var(--dt-dupe)] text-white"}`}>{d.dupeLabel === "close-dupe" ? "Close dupe" : "Exact match"}</span>
                <span className="bg-[var(--dt-dupe-soft)] px-1.5 py-0.5 text-xs font-semibold text-[var(--dt-dupe-deep)]">Save {d.savingsPercent}%</span>
              </span>
              <span className="mt-3 block text-xs font-medium text-ink/70">Dupe by {du.brand}</span>
              <span className="mt-0.5 line-clamp-2 text-base font-semibold leading-snug tracking-[-0.01em] group-hover:underline group-hover:underline-offset-4">{nameWithoutBrand(du.brand, du.name)}</span>
              <span className="mt-1 text-sm"><b className="font-semibold">{price(du)}</b> <s className="text-ink/60">{price(o)}</s></span>
              <dl className="sv-spec mt-4">
                {actives.length > 0 && <div><dt>Key ingredients</dt><dd>{actives.join(", ")}</dd></div>}
                <div><dt>Same formula as</dt><dd className="line-clamp-2">{o.brand} {nameWithoutBrand(o.brand, o.name)}</dd></div>
              </dl>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
