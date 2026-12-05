import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown, FlaskConical, LayoutGrid, Search, ShieldCheck, Sparkles, Layers, X } from "lucide-react";
import { useSearchDupes } from "@/hooks/api/useSearch";
import type { DupeWithProducts } from "@/types/api";
import { productLabel } from "./format";
import { PinkStar } from "./Art";
import { MODES, type Mode } from "./picks-data";

// Landing hero, built from the founder's reference (28 Nov): serif "too smart / to be sold."
// around the coloured mascot, two side notes, one wide search bar, "explore by" menus and a
// quiet strip of trust points. Everything a first-time visitor needs fits on the first screen.

/* ── search: one wide bar, live results underneath ─────────────────────────── */
// The API returns one row per original→dupe pair, so an original with three dupes came back as
// three identical-looking rows. Group by original, keep its best match, and rank by how well the
// ORIGINAL matches what was typed (then by match %), so "retinol" leads with a retinol product.
type Group = { best: DupeWithProducts; count: number; relevance: number };
function groupResults(list: DupeWithProducts[], query: string): Group[] {
  const q = query.trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  const groups = new Map<string, Group>();
  for (const d of list) {
    const key = d.original.id || `${d.original.brand}|${d.original.name}`;
    const g = groups.get(key);
    if (!g) groups.set(key, { best: d, count: 1, relevance: 0 });
    else {
      g.count += 1;
      if (d.similarityScore > g.best.similarityScore) g.best = d;
    }
  }
  for (const g of groups.values()) {
    const o = `${g.best.original.brand} ${g.best.original.name}`.toLowerCase();
    const du = `${g.best.dupe.brand} ${g.best.dupe.name}`.toLowerCase();
    let r = 0;
    if (q && g.best.original.brand.toLowerCase().startsWith(q)) r += 4;
    if (q && o.includes(q)) r += 3;
    else if (words.length > 1 && words.every((w) => o.includes(w))) r += 2;
    if (q && du.includes(q)) r += 1;
    g.relevance = r;
  }
  return [...groups.values()].sort((a, b) => b.relevance - a.relevance || b.best.similarityScore - a.best.similarityScore);
}

function HeroSearch() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { data: results, isLoading } = useSearchDupes(debounced);
  const groups = groupResults(results ?? [], debounced).slice(0, 5);
  const inputRef = useRef<HTMLInputElement>(null);
  // the full hint is cut off on phones, so phones get a shorter one
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 520px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 520px)");
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = () => navigate(q.trim() ? `/browse?q=${encodeURIComponent(q.trim())}` : "/browse");

  return (
    <div ref={boxRef} className="relative mx-auto w-full max-w-2xl">
      <form role="search" onSubmit={(e) => { e.preventDefault(); go(); }} className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 sm:left-5 -translate-y-1/2 text-[var(--dt-ink)]/60" />
        <input
          ref={inputRef}
          type="search"
          name="q"
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
          placeholder={narrow ? "Product, ingredient or concern…" : "Search for a skin concern, ingredient or product…"}
          aria-label="Search for a skin concern, ingredient or product"
          className={`dt-search h-14 w-full rounded border border-[var(--dt-ink)]/25 bg-white pl-12 text-base ${q ? "pr-24 sm:pr-28" : "pr-14 sm:pr-16"} shadow-[0_10px_30px_-22px_rgba(18,16,22,.45)] transition-[border-color,box-shadow] placeholder:text-[var(--dt-ink)]/55 hover:border-[var(--dt-ink)]/45 focus:border-[var(--dt-teal)] focus:shadow-[0_0_0_3px_rgba(25,92,108,0.18)] focus:outline-none sm:pl-14`}
        />
        {q && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => { setQ(""); setOpen(false); inputRef.current?.focus(); }}
            className="absolute right-14 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded text-[var(--dt-ink)]/60 hover:bg-[var(--dt-ink)]/[0.05] hover:text-[var(--dt-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--dt-teal)]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Find dupes"
          className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded bg-[var(--dt-teal)] text-white transition-colors hover:bg-[var(--dt-teal-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]"
        >
          <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </form>

      {open && debounced.length >= 2 && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded border border-[var(--dt-ink)]/10 bg-white text-left shadow-[0_20px_50px_-20px_rgba(18,16,22,.35)]">
          {isLoading && <p className="px-5 py-3 text-sm text-[var(--dt-ink)]/70">Searching…</p>}
          {!isLoading && groups.map(({ best: d, count }) => (
            <button key={d.id} type="button" onClick={() => navigate(`/dupe/${d.id}`)} className="flex min-h-14 w-full items-center gap-3 border-b border-[var(--dt-ink)]/[0.06] px-5 py-2.5 text-left last:border-b-0 hover:bg-[var(--dt-ink)]/[0.04] focus-visible:bg-[var(--dt-ink)]/[0.06] focus-visible:outline-none">
              <img src={d.original.image || "/placeholder.svg"} alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded object-contain" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{productLabel(d.original.brand, d.original.name)}</span>
                <span className="mt-0.5 flex min-w-0 gap-1 text-xs text-[var(--dt-ink)]/75">
                  <span className="shrink-0">Best dupe:</span>
                  <span className="truncate font-medium text-[var(--dt-ink)]">{productLabel(d.dupe.brand, d.dupe.name)}</span>
                  {count > 1 && <span className="shrink-0">+{count - 1} more</span>}
                </span>
              </span>
              <span className="shrink-0 text-xs font-bold">{d.similarityScore}% match</span>
            </button>
          ))}
          {!isLoading && groups.length === 0 && (
            <p className="px-5 py-3 text-sm" aria-live="polite">No dupes yet for “{debounced}”. Try the brand name on its own.</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ── "or explore by": three small menus fed by the Start-here lists ─────────── */
const EXPLORE: { mode: Mode; label: string; icon: typeof Sparkles }[] = [
  { mode: "skin goal", label: "Skin goal", icon: Sparkles },
  { mode: "category", label: "Category", icon: LayoutGrid },
  { mode: "active", label: "Active", icon: FlaskConical },
];

function ExploreBy() {
  const [open, setOpen] = useState<Mode | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div ref={wrapRef} className="mt-5 text-center">
      <p className="text-sm text-[var(--dt-ink)]/70">or explore by</p>
      <div className="mt-2.5 flex flex-wrap justify-center gap-2">
        {EXPLORE.map(({ mode, label, icon: Icon }) => {
          const isOpen = open === mode;
          const menuId = `${uid}-${mode.replace(/\s/g, "-")}`;
          return (
            <div key={mode} className="relative">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={menuId}
                onClick={() => setOpen(isOpen ? null : mode)}
                className={`inline-flex min-h-11 items-center gap-2 rounded border px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)] ${isOpen ? "border-[var(--dt-teal)] bg-[var(--dt-teal)] text-white" : "border-[var(--dt-ink)]/25 bg-white hover:border-[var(--dt-ink)]"}`}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
                {label}
                <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <ul id={menuId} className="absolute left-1/2 top-[calc(100%+8px)] z-50 max-h-[min(22rem,60vh)] w-56 -translate-x-1/2 overflow-y-auto rounded border border-[var(--dt-ink)]/10 bg-white p-1.5 text-left shadow-[0_20px_50px_-20px_rgba(18,16,22,.35)]">
                  {MODES[mode].picks.map((p) => (
                    <li key={p.label}>
                      <Link
                        to={p.to}
                        onClick={() => setOpen(null)}
                        className="flex min-h-11 items-center rounded-[3px] px-3 text-sm hover:bg-[var(--dt-ink)]/[0.05] focus-visible:bg-[var(--dt-ink)]/[0.07] focus-visible:outline-none"
                      >
                        {p.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── a line-drawn dropper beside "too", like the reference ──────────────────── */
function LineDropper({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 120" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      {/* motion strokes */}
      <path d="M8 46 L20 50 M6 60 L19 60 M8 74 L20 70" />
      {/* bulb + collar */}
      <path d="M48 6 C40 6 37 12 37 20 L37 30 L59 30 L59 20 C59 12 56 6 48 6 Z" fill="currentColor" />
      <rect x="33" y="30" width="30" height="10" rx="2" />
      {/* bottle */}
      <path d="M36 40 L36 48 C30 52 28 56 28 62 L28 106 C28 111 31 114 36 114 L60 114 C65 114 68 111 68 106 L68 62 C68 56 66 52 60 48 L60 40" />
      {/* serum inside */}
      <path d="M30 84 L66 84 L66 106 C66 109 64 112 60 112 L36 112 C32 112 30 109 30 106 Z" fill="currentColor" opacity=".18" stroke="none" />
      <path d="M46 52 L46 96" opacity=".55" />
      {/* label */}
      <rect x="36" y="64" width="24" height="12" rx="1.5" />
    </svg>
  );
}

const TRUST = [
  { icon: FlaskConical, text: "Ingredient-verified" },
  { icon: Layers, text: "2,500+ dupes" },
  { icon: ShieldCheck, text: "Brands can’t pay to rank" },
];

const Hero = () => (
  <section className="relative z-10">
    {/* thin decorative arcs in the lower corners (clipped on their own, so the menus can overflow) */}
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <span className="absolute -bottom-40 -left-40 hidden h-80 w-80 rounded-full border border-[var(--dt-ink)]/15 md:block" />
      <span className="absolute -bottom-44 -right-36 hidden h-80 w-80 rounded-full border border-[var(--dt-ink)]/15 md:block" />
      <PinkStar mono className="absolute bottom-24 right-[6%] hidden w-4 md:block" />
    </div>

    <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-10 md:px-8 md:pt-10">
      {/* stage: headline around the mascot */}
      <div className="relative">
        {/* the big slogan is the visual hook; the page's real heading (h1) is the plain line
            under it, so search engines read what Skinevora does, with no hidden text */}
        <p className="relative z-0 text-center">
          <span className="dt-serif relative inline-block text-[clamp(3.6rem,10.5vw,8.4rem)] leading-[0.92] tracking-[-0.02em]">
            <LineDropper className="absolute right-full top-[0.02em] mr-1 hidden h-[0.9em] -rotate-12 text-[var(--dt-ink)] sm:block" />
            too smart
          </span>
          <span className="sr-only"> to be sold.</span>
        </p>

        {/* the mascot: the founder's own Skinevora character (Canva), edited for the site: teal lab coat,
            no wings, no wand, heavier lids + smirk (scripts/mascot/edit-fairy.mjs). Head-and-shoulders
            portrait; her teal coat must not sit under the black type, so no overlap.
            The previous mascots (mascot-girl.svg, mascot-peep.svg) are kept in public/home. */}
        <div className="relative z-10 mx-auto mt-2 w-[11rem] sm:w-[13rem] md:w-[14.5rem]">
          <picture>
            <source srcSet="/home/mascot-portrait.webp" type="image/webp" />
            <img src="/home/mascot-portrait.png" alt="" width={425} height={400} className="w-full [mask-image:linear-gradient(to_bottom,#000_80%,transparent)]" />
          </picture>
          {/* small sparkles around her */}
          <PinkStar mono className="absolute -left-6 top-[30%] w-4" />
          <PinkStar mono className="absolute -right-5 top-[8%] w-3" />
        </div>

        <p aria-hidden="true" className="dt-serif relative z-20 -mt-1 text-center text-[clamp(3.4rem,10vw,8rem)] leading-[0.92] tracking-[-0.02em]">
          to be sold.
        </p>

        {/* side notes (desktop): a playful "the ad says / we say" pair, one shared format,
            mirrored either side of the mascot */}
        {[
          { side: "left", label: "The ad says", line: "“Luxury in every drop.”", note: "Mostly water, plus a famous logo." },
          { side: "right", label: "We say", line: "“Same drop, smaller bill.”", note: "Read the ingredients, keep the change." },
        ].map((n) => (
          <div
            key={n.side}
            className={`absolute top-[42%] hidden w-[16rem] lg:block ${n.side === "left" ? "left-0 text-left xl:left-[3%]" : "right-0 text-right xl:right-[3%]"}`}
          >
            <p className="font-['Playfair_Display',Georgia,serif] text-base italic text-[var(--dt-ink)]/70">{n.label}</p>
            <p className="dt-serif mt-1 whitespace-nowrap text-xl leading-tight">{n.line}</p>
            <p className="mt-1.5 text-balance text-sm text-[var(--dt-ink)]/75">{n.note}</p>
          </div>
        ))}
      </div>

      <h1 className="mx-auto mt-4 max-w-xl text-balance text-center font-sans text-lg font-normal leading-snug tracking-normal text-[var(--dt-ink)]/85 md:text-xl">
        Skinevora finds cheaper products with the same ingredients as the expensive ones you love.
      </h1>

      <div className="mt-6">
        <HeroSearch />
        <ExploreBy />
      </div>

      {/* trust strip */}
      <ul className="mx-auto mt-8 grid max-w-3xl gap-y-2 rounded border border-[var(--dt-ink)]/10 bg-white/70 px-6 py-4 text-sm sm:grid-cols-3 sm:divide-x sm:divide-[var(--dt-ink)]/10">
        {TRUST.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center justify-center gap-2.5 sm:px-4">
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Hero;
