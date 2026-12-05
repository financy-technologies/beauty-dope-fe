import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown, FlaskConical, LayoutGrid, Search, ShieldCheck, Sparkles, Layers, X } from "lucide-react";
import { useSearchDupes } from "@/hooks/api/useSearch";
import type { DupeWithProducts } from "@/types/api";
import { productLabel } from "./format";
import { MODES, type Mode } from "./picks-data";

// Landing hero (rebuilt 5 Dec 2026): type and colour only, no mascot, no photos, no product card.
// One deep-teal panel (the footer teal, so the page opens and closes on the same colour) holds the
// slogan, the plain h1, the search and the explore menus. Previous hero: HeroClassic.tsx.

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
          placeholder={narrow ? "Product or ingredient…" : "Search for a skin concern, ingredient or product…"}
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
      <p className="text-sm text-white/80">or explore by</p>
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
                className={`inline-flex min-h-11 items-center gap-2 rounded border px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${isOpen ? "border-white bg-[var(--dt-teal-deep)] text-white" : "border-white bg-white text-[var(--dt-ink)] hover:bg-white/90"}`}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
                {label}
                <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <ul id={menuId} className="absolute left-1/2 top-[calc(100%+8px)] z-50 max-h-[min(22rem,60vh)] w-56 -translate-x-1/2 overflow-y-auto rounded border border-[var(--dt-ink)]/10 bg-white p-1.5 text-left text-[var(--dt-ink)] shadow-[0_20px_50px_-20px_rgba(18,16,22,.35)]">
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

/* the logo's four-point star, drawn as a thin outline for the panel's corner */
function StarOutline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="0.6">
      <path d="M50 0 C55 35 65 45 100 50 C65 55 55 65 50 100 C45 65 35 55 0 50 C35 45 45 35 50 0 Z" />
    </svg>
  );
}

const TRUST = [
  { icon: FlaskConical, text: "Ingredient-verified" },
  { icon: Layers, text: "2,500+ dupes" },
  { icon: ShieldCheck, text: "Brands can’t pay to rank" },
];

const Hero = () => (
  <section className="relative z-10 px-3 pt-3 md:px-6 md:pt-5">
    <div className="relative mx-auto max-w-[88rem] rounded-2xl bg-[var(--dt-teal)] text-white">
      {/* decoration only: two outlined stars from the logo, clipped to the panel */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <StarOutline className="absolute -right-24 -top-24 w-[26rem] text-white/[0.14] md:w-[34rem]" />
        <StarOutline className="absolute -bottom-16 -left-16 hidden w-56 text-white/[0.10] md:block" />
      </div>

      <div className="relative mx-auto max-w-4xl px-5 py-14 text-center md:px-8 md:py-[4.5rem]">
        <p className="text-sm font-semibold text-white/80">India’s ingredient-first dupe finder</p>
        {/* the slogan is the hook; the real page heading (h1) is the plain line under it */}
        <p className="dt-serif mt-4 text-[clamp(3.4rem,9.4vw,7.75rem)] leading-[0.92] tracking-[-0.02em]">
          too smart<br />to be sold.
        </p>
        <h1 className="mx-auto mt-7 max-w-xl text-balance font-sans text-lg font-normal leading-snug tracking-normal text-white/90 md:text-xl">
          Skinevora finds cheaper products with the same ingredients as the expensive ones you love.
        </h1>

        <div className="mt-9 text-[var(--dt-ink)]">
          <HeroSearch />
        </div>
        <ExploreBy />

        <ul className="mt-10 flex flex-wrap justify-center gap-x-7 gap-y-2 text-sm text-white/85">
          {TRUST.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Hero;
