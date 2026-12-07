import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";
import { useSearchDupes } from "@/hooks/api/useSearch";
import type { DupeWithProducts } from "@/types/api";
import { productLabel } from "./format";
import { MODES, type Mode } from "./picks-data";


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

// Real searches that return results, so the first click shows what the site does.
const TRY = ["The Ordinary", "Cetaphil", "Niacinamide", "Sunscreen", "Retinol"];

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
    <div ref={boxRef} className="relative w-full">
      <label htmlFor="hero-search" className="block text-sm font-semibold">Search any product, brand or ingredient</label>
      <div className="relative">
      <form role="search" onSubmit={(e) => { e.preventDefault(); go(); }} className="mt-2 flex items-center gap-3 border-b-[1.5px] border-[var(--dt-ink)] pb-3 focus-within:border-[var(--dt-cobalt)] sm:gap-5">
        <Search aria-hidden="true" className="h-6 w-6 shrink-0 text-ink/60" />
        <input
          id="hero-search"
          ref={inputRef}
          type="search"
          name="q"
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
          placeholder={narrow ? "Product or ingredient…" : "e.g. The Ordinary Niacinamide"}
          className="dt-search h-14 min-w-0 flex-1 border-0 bg-transparent text-xl placeholder:text-ink/40 focus:outline-none md:h-16 md:text-[2rem] md:tracking-[-0.02em]"
        />
        {q && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => { setQ(""); setOpen(false); inputRef.current?.focus(); }}
            className="grid h-11 w-11 shrink-0 place-items-center text-ink/60 hover:bg-ink/[0.05] hover:text-[var(--dt-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--dt-cobalt)]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search"
          className="inline-flex h-12 shrink-0 items-center gap-2 bg-[var(--dt-cobalt)] px-4 text-base font-semibold text-white transition-colors hover:bg-[var(--dt-dupe-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)] sm:px-7"
        >
          <span className="hidden sm:inline">Search</span>
          <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </form>
      {open && debounced.length >= 2 && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-40 overflow-hidden border border-[var(--dt-ink)] bg-white text-left shadow-[0_20px_50px_-24px_rgba(18,18,18,.35)]">
          {isLoading && <p className="px-5 py-3 text-sm text-ink/70">Searching…</p>}
          {!isLoading && groups.map(({ best: d, count }) => (
            <button key={d.id} type="button" onClick={() => navigate(`/dupe/${d.id}`)} className="flex min-h-14 w-full items-center gap-3 border-b border-[var(--dt-hair)] px-5 py-2.5 text-left last:border-b-0 hover:bg-[var(--dt-band)] focus-visible:bg-[var(--dt-band)] focus-visible:outline-none">
              <img src={d.original.image || "/placeholder.svg"} alt="" width={36} height={36} className="h-9 w-9 shrink-0 object-contain" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{productLabel(d.original.brand, d.original.name)}</span>
                <span className="mt-0.5 flex min-w-0 gap-1 text-xs text-ink/75">
                  <span className="shrink-0">Best dupe:</span>
                  <span className="truncate font-medium text-[var(--dt-ink)]">{productLabel(d.dupe.brand, d.dupe.name)}</span>
                  {count > 1 && <span className="shrink-0">+{count - 1} more</span>}
                </span>
              </span>
              <span className="sv-match shrink-0">{d.similarityScore}% match</span>
            </button>
          ))}
          {!isLoading && groups.length === 0 && (
            <p className="px-5 py-3 text-sm" aria-live="polite">No dupes yet for “{debounced}”. Try the brand name on its own.</p>
          )}
        </div>
      )}
      </div>

      <p className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm">
        <span className="mr-2 text-ink/60">Try</span>
        {TRY.map((t, i) => (
          <span key={t} className="inline-flex items-center">
            <button
              type="button"
              onClick={() => { setQ(t); setOpen(true); inputRef.current?.focus(); }}
              className="min-h-9 font-medium underline decoration-ink/30 decoration-[1.5px] underline-offset-4 hover:text-[var(--dt-cobalt)] hover:decoration-[var(--dt-cobalt)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-cobalt)]"
            >
              {t}
            </button>
            {i < TRY.length - 1 && <span aria-hidden="true" className="mx-2 text-ink/30">/</span>}
          </span>
        ))}
      </p>

    </div>
  );
}

/* ── "or explore by": three small menus fed by the Start-here lists ─────────── */
const EXPLORE: { mode: Mode; label: string }[] = [
  { mode: "skin goal", label: "Skin goal" },
  { mode: "category", label: "Category" },
  { mode: "active", label: "Active" },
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
    <div ref={wrapRef} className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <p className="text-sm text-ink/60">Or browse by</p>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        {EXPLORE.map(({ mode, label }) => {
          const isOpen = open === mode;
          const menuId = `${uid}-${mode.replace(/\s/g, "-")}`;
          return (
            <div key={mode} className="relative">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={menuId}
                onClick={() => setOpen(isOpen ? null : mode)}
                className={`inline-flex min-h-11 items-center gap-1 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-cobalt)] ${isOpen ? "text-[var(--dt-cobalt)]" : "text-[var(--dt-ink)] hover:text-[var(--dt-cobalt)]"}`}
              >
                {label.toLowerCase()}
                <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <ul id={menuId} className="absolute left-0 top-[calc(100%+8px)] z-50 max-h-[min(22rem,60vh)] w-56 overflow-y-auto border border-[var(--dt-ink)] bg-white p-1.5 text-left text-[var(--dt-ink)] shadow-[0_20px_50px_-24px_rgba(18,18,18,.35)]">
                  {MODES[mode].picks.map((p) => (
                    <li key={p.label}>
                      <Link
                        to={p.to}
                        onClick={() => setOpen(null)}
                        className="flex min-h-11 items-center rounded-none px-3 text-sm hover:bg-ink/[0.05] focus-visible:bg-ink/[0.07] focus-visible:outline-none"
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

const FACTS = ["Ingredient-verified", "2,500+ dupes", "Brands can’t pay to rank"];

// Hero (7 Dec 2026, v2). The slogan runs the full width on one line; under it, the plain
// sentence (the h1) sits in the left rail and the search takes the rest, the same two-column
// rail the sections further down use. Facts are one quiet line, not a bulleted list.
const Hero = () => (
  <section className="relative z-10 mx-auto max-w-[88rem] px-4 md:px-10">
    <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pt-10 md:pt-14">
      <p className="text-sm font-semibold">India’s ingredient-first dupe finder</p>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink/70">
        {FACTS.map((t) => (
          <li key={t} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--dt-cobalt)]" />
            {t}
          </li>
        ))}
      </ul>
    </div>

    {/* the slogan is the hook; the real page heading (h1) is the plain line below it */}
    <p className="mt-6 text-[clamp(3.4rem,9.4vw,9rem)] font-bold leading-[0.88] tracking-[-0.055em] md:mt-8 md:whitespace-nowrap">
      too smart to be <span className="text-[var(--dt-cobalt)]">sold.</span>
    </p>

    <div className="mt-10 grid gap-8 border-t-[1.5px] border-[var(--dt-ink)] pt-8 md:mt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] md:gap-10 md:pt-10">
      <h1 className="max-w-xs text-balance text-lg font-normal leading-snug tracking-normal md:text-xl">
        Skinevora finds cheaper products with the same ingredients as the expensive ones.
      </h1>
      <div>
        <HeroSearch />
        <div className="mt-3">
          <ExploreBy />
        </div>
      </div>
    </div>
  </section>
);

export default Hero;
