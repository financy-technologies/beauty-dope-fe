import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Droplet, FlaskConical, Heart, Plus, ShieldCheck, Sparkles, Tag } from "lucide-react";
import { useCategories } from "@/hooks/api/useCategories";
import { useProducts } from "@/hooks/api/useProducts";
import { useFeaturedDupes } from "@/hooks/api/useDupes";
import type { DupeWithProducts } from "@/types/api";
import { fallbackImg, nameWithoutBrand, price, type Priced } from "./format";
import { ScriptLabel } from "./Art";


/* ── The label says… busted. ────────────────────────────────────────────────── */
const CLAIMS = [
  { claim: "Chemical-free", tag: "Busted", icon: Droplet, body: "Everything in the jar is a chemical — water included. The phrase tells you nothing about safety or results.", tips: ["Ignore the buzzword", "Check the actual ingredient list", "Look for what's in it, not what's 'free'"] },
  { claim: "Hypoallergenic", tag: "Unregulated", icon: ShieldCheck, body: "There's no legal test behind it. Any brand can print it on any product.", tips: ["Patch-test anyway", "Scan for fragrance and essential oils", "Trust the INCI list over the badge"] },
  { claim: "Clinically proven", tag: "Ask questions", icon: FlaskConical, body: "Often a small, brand-funded study where a few dozen people said their skin 'felt' better.", tips: ["Ask: proven what?", "Ask: on how many people?", "Ask: who paid for it?"] },
  { claim: "Shrinks your pores", tag: "Misleading", icon: Sparkles, body: "Pore size is mostly genetic. Products can only make pores look smaller by keeping them clear.", tips: ["Look for salicylic acid", "Niacinamide helps with oil", "Skip anything promising 'permanent'"] },
  { claim: "Pricier means it works better", tag: "Busted", icon: Tag, body: "You're paying for packaging, fragrance and ad budgets. Same actives at the same strength work the same.", tips: ["Compare the actives, not the price", "Check the concentration", "Let the dupe do the job"] },
];

export function BeautyMyths() {
  const [open, setOpen] = useState(0);
  return (
    <div className="grid gap-10 md:grid-cols-[0.85fr_1.15fr]">
      <div className="md:sticky md:top-24 md:self-start">
        <ScriptLabel>Beauty myths</ScriptLabel>
        <h2 className="sv-h2">the label<br />says… busted.</h2>
        <p className="sv-intro">
          Beauty marketing runs on words that sound scientific and mean very little. Here’s what five of the most common ones actually mean.
        </p>

        <div className="sv-content max-w-xs">
          <a
            href="#how-we-match"
            className="flex min-h-12 w-full items-center justify-between gap-3 rounded bg-[var(--dt-teal)] px-6 text-base font-semibold text-white transition-colors hover:bg-[var(--dt-teal-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]"
          >
            See how we check a formula <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </a>
          <Link to="/ingredient-analyzer" className="mt-1 inline-block rounded-sm py-3 text-sm font-semibold text-[var(--dt-ink)] underline decoration-[var(--dt-ink)]/70 decoration-[1.5px] underline-offset-4 hover:text-[var(--dt-teal)] hover:decoration-[var(--dt-teal)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]">
            or fact-check an ingredient list yourself
          </Link>
        </div>
      </div>

      <ol className="divide-y divide-[var(--dt-ink)]/10">
        {CLAIMS.map((c, i) => {
          const isOpen = open === i;
          return (
            <li key={c.claim} className={`transition-colors ${isOpen ? "rounded-xl border border-[var(--dt-ink)]/10 bg-white p-5" : "px-5 py-4"}`}>
              <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="flex min-h-12 w-full items-center gap-4 rounded-lg text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--dt-ink)]">
                {isOpen ? (
                  <span className="dt-serif w-6 shrink-0 text-center text-2xl">{i + 1}</span>
                ) : (
                  <c.icon aria-hidden="true" className="h-5 w-6 shrink-0 text-[var(--dt-ink)]/80" />
                )}
                <span className="dt-serif min-w-0 flex-1 text-[1.7rem] leading-tight">“{c.claim}”</span>
                <span className="hidden rounded-full bg-[var(--dt-ink)]/[0.07] px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--dt-ink)] sm:inline">{c.tag}</span>
                <ArrowUpRight aria-hidden="true" className={`h-4 w-4 shrink-0 text-[var(--dt-ink)]/70 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-90" : ""}`} />
              </button>
              {isOpen && (
                <div className="pl-10 sm:pr-8">
                  <p className="mt-3 text-sm leading-relaxed text-[var(--dt-ink)]/80">{c.body}</p>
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

/* ── The method ─────────────────────────────────────────────────────────────── */
const STEPS = [
  ["Name the suspect", "Type any expensive skincare or makeup product. We know 50,000+ of them."],
  ["We dissect the formula", "Ingredient lists, active concentrations and formulation similarity — compared across thousands of affordable alternatives."],
  ["Case closed. Money saved.", "Ranked dupes with similarity scores, community ratings and real savings. No guesswork."],
];

export function TheMethod() {
  return (
    <div className="grid items-center gap-10 md:grid-cols-2">
      <div>
        <ScriptLabel>How we match</ScriptLabel>
        <h2 className="sv-h2">ingredient science.<br />not brand loyalty.</h2>
        <ol className="sv-content divide-y divide-[var(--dt-ink)]/10">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="flex gap-4 py-4">
              <span className="dt-serif w-6 shrink-0 text-2xl leading-none">{i + 1}</span>
              <span>
                <span className="dt-serif block text-2xl leading-tight">{t}</span>
                <span className="mt-1 block max-w-sm text-sm leading-relaxed text-[var(--dt-ink)]/80">{d}</span>
              </span>
            </li>
          ))}
        </ol>
        <Link to="/browse" className="mt-6 inline-flex min-h-12 items-center gap-3 rounded bg-[var(--dt-teal)] px-6 text-base font-semibold text-white transition-colors hover:bg-[var(--dt-teal-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]">
          See every dupe <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </Link>
      </div>

      <div className="mx-auto w-full max-w-md">
        <img
          src="/home/method-dropper.jpg"
          alt="A hand squeezing a dropper of serum into an amber glass bottle"
          width={800}
          height={1000}
          loading="lazy"
          className="aspect-[4/5] w-full rounded-3xl object-cover"
        />
      </div>
    </div>
  );
}

/* ── Our departments ────────────────────────────────────────────────────────── */
// Editorial stills for each department (Unsplash, see public/home/CREDITS.md);
// any department not listed falls back to its API image.
// All three are in colour (amber serum, the brush's own colours, chestnut hair) on ONE shared
// ground: the makeup photo's light grey. Made by scratchpad imgtool/dept-colour.mjs.
const DEPT_PHOTOS: Record<string, { src: string; alt: string }> = {
  skin:   { src: "/home/dept-skin-colour.jpg",   alt: "A serum bottle with a dropper, filled with amber serum" },
  makeup: { src: "/home/dept-makeup-colour.jpg", alt: "A single makeup brush on a light background" },
  hair:   { src: "/home/dept-hair-colour.jpg",   alt: "Profile of a woman with long chestnut hair" },
};
const DEPT_ORDER = ["skin", "makeup", "hair"];

export function Departments() {
  const { data } = useCategories();
  const cats = [...(data ?? [])].sort((a, b) => {
    const ia = DEPT_ORDER.indexOf(a.slug);
    const ib = DEPT_ORDER.indexOf(b.slug);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <section className="sv-section mx-auto max-w-6xl px-4 md:px-8">
      <h2 className="sv-h2">our departments</h2>
      <div className="sv-content grid gap-x-6 gap-y-10 md:grid-cols-3">
        {cats.map((c) => {
          const photo = DEPT_PHOTOS[c.slug] ?? (c.image_url ? { src: c.image_url, alt: c.name } : null);
          const subs = c.subcategories.map((s) => s.replace(/-/g, " "));
          return (
            <Link key={c.id} to={`/browse?category=${c.slug}`} className="group block">
              <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#ececec]">
                {photo && (
                  <img src={photo.src} alt={photo.alt} loading="lazy" width={900} height={1125} className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                )}
              </span>
              <span className="mt-4 block border-t border-[var(--dt-ink)]/15 pt-4">
                <span className="dt-serif block text-3xl capitalize group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{c.name}</span>
                <span className="mt-1.5 block text-sm text-[var(--dt-ink)]/70">
                  {subs.slice(0, 3).join(", ")}
                  {subs.length > 3 && ` and ${subs.length - 3} more`}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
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

      <div className="sv-content grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        {(data ?? []).map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} className="group">
            <span className="text-xs font-medium capitalize text-[var(--dt-ink)]/70">{p.category}</span>
            <span className="relative mt-2 block aspect-square">
              <img src={p.imageUrl || "/placeholder.svg"} onError={fallbackImg} alt={p.name} loading="lazy" width={300} height={300} className="h-full w-full object-contain mix-blend-multiply transition-transform group-hover:-translate-y-1 motion-reduce:transition-none" />
              <span className="absolute bottom-1 right-1 rounded-full bg-[var(--dt-dupe)] px-2 py-0.5 text-sm font-bold text-white">✦ Dupes</span>
            </span>
            <span className="mt-3 block text-xs font-medium text-[var(--dt-ink)]/70">{p.brand}</span>
            <span className="mt-0.5 line-clamp-2 text-sm font-medium leading-snug">{nameWithoutBrand(p.brand, p.name)}</span>
            <span className="mt-2 block text-sm font-bold">{price(p as unknown as Priced)}</span>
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
type Featured = DupeWithProducts & { dupeLabel?: string };

export function WeeklyDupes() {
  const { data } = useFeaturedDupes(4);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="sv-h2">this week’s dupes.</h2>
          <p className="sv-intro">The dupes everyone’s saving this week. Checked against the ingredient list and rated by the community.</p>
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" /> Brands can’t pay to be listed or ranked.
          </p>
        </div>
        <Link to="/browse" className="inline-flex min-h-12 items-center gap-3 rounded bg-[var(--dt-teal)] px-6 text-base font-semibold text-white transition-colors hover:bg-[var(--dt-teal-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]">View all dupes <ArrowRight aria-hidden="true" className="h-5 w-5" /></Link>
      </div>

      <div className="sv-content grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {((data ?? []) as Featured[]).map((d) => {
          const o = d.original as typeof d.original & Priced;
          const du = d.dupe as typeof d.dupe & Priced;
          return (
            <Link key={d.id} to={`/dupe/${d.id}`} className="group min-w-0">
              <span className="relative block rounded-2xl bg-white/60 p-3 transition-shadow group-hover:shadow-[0_24px_40px_-28px_rgba(18,16,22,.45)]">
                <span className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1">
                  <span className={`rounded-full px-2 py-0.5 text-sm font-semibold ${d.dupeLabel === "close-dupe" ? "bg-[var(--dt-dupe-soft)] text-[var(--dt-dupe-deep)]" : "bg-[var(--dt-dupe)] text-white"}`}>{d.dupeLabel === "close-dupe" ? "Close Dupe" : "Exact Match"}</span>
                  <span className="rounded-full bg-[var(--dt-dupe-soft)] px-2 py-0.5 text-sm font-semibold text-[var(--dt-dupe-deep)]">Save {d.savingsPercent}%</span>
                </span>
                <Heart aria-hidden="true" className="absolute right-3 top-3 z-10 h-4 w-4 text-[var(--dt-ink)]/70" />
                <span className="grid aspect-[4/3] grid-cols-2 gap-1 pt-6">
                  <img src={o.image || "/placeholder.svg"} onError={fallbackImg} alt={o.name} loading="lazy" width={200} height={150} className="h-full w-full object-contain mix-blend-multiply" />
                  <img src={du.image || "/placeholder.svg"} onError={fallbackImg} alt={du.name} loading="lazy" width={200} height={150} className="h-full w-full object-contain mix-blend-multiply" />
                </span>
                <span className="mt-2 block text-xs font-medium capitalize text-[var(--dt-ink)]/70">{d.category}</span>
              </span>
              <span className="mt-4 flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-[var(--dt-ink)]/70">Original by {o.brand}</span>
                  <span className="mt-0.5 line-clamp-2 text-sm leading-snug text-[var(--dt-ink)]/85">{nameWithoutBrand(o.brand, o.name)}</span>
                </span>
                <span className="shrink-0 text-sm text-[var(--dt-ink)]/70 line-through">{price(o)}</span>
              </span>
              <span className="mt-3 flex items-start justify-between gap-3 border-t border-[var(--dt-ink)]/10 pt-3">
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-[var(--dt-ink)]/70">Dupe by {du.brand}</span>
                  <span className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug">{nameWithoutBrand(du.brand, du.name)}</span>
                </span>
                <span className="shrink-0 text-base font-bold">{price(du)}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
