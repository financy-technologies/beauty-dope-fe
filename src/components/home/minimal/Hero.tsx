import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useSearchDupes } from "@/hooks/api/useSearch";
import { useFeaturedDupes } from "@/hooks/api/useDupes";
import { useTopBrands } from "@/hooks/api/useProductDetail";
import { label, type Featured } from "./shared";
import { RoundArrows } from "./RoundArrows";
import { Orbit } from "./Orbit";

const FALLBACK_BRANDS = ["Lotus Herbals", "Pilgrim", "Mamaearth", "The Derma Co", "Olay", "Fixderma"];

/* ── circular text badge ("find your dupe") ───────────────────────────────────── */
function DupeBadge() {
  return (
    <Link to="/browse" aria-label="Browse all dupes" className="group relative block h-28 w-28 shrink-0">
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:rotate-90" aria-hidden="true">
        <defs>
          <path id="dupe-ring" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" />
        </defs>
        <text fontSize="10.5" fontWeight="600" letterSpacing="2.4" fill="var(--m-ink)">
          <textPath href="#dupe-ring">FIND YOUR DUPE · FIND YOUR DUPE ·</textPath>
        </text>
      </svg>
      <span className="absolute inset-[26%] grid place-items-center rounded-full bg-[var(--m-deep)] text-white">
        <ArrowUpRight className="h-5 w-5" />
      </span>
    </Link>
  );
}

/* ── search + popular brands ──────────────────────────────────────────────────── */
function Search() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { data, isLoading } = useSearchDupes(debounced);
  const { data: top } = useTopBrands(6);
  const brands = top && top.length ? top.slice(0, 6) : FALLBACK_BRANDS;

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={boxRef} className="relative max-w-md">
      <form
        onSubmit={(e) => { e.preventDefault(); navigate(q.trim() ? `/browse?q=${encodeURIComponent(q.trim())}` : "/browse"); }}
        className="flex items-center border-b-2 border-[var(--m-ink)] focus-within:border-[var(--m-teal)]"
      >
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Name a luxury product"
          aria-label="Search a product"
          className="h-12 min-w-0 flex-1 bg-transparent text-base text-[var(--m-ink)] placeholder:text-[var(--m-muted)] focus:outline-none"
        />
        <button type="submit" className="flex items-center gap-1.5 text-sm font-semibold text-[var(--m-ink)] hover:text-[var(--m-teal)]">
          Find dupes <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {open && debounced.length >= 2 && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-40 border border-[var(--m-line)] bg-white">
          {isLoading && <p className="px-4 py-3 text-sm text-[var(--m-muted)]">Searching…</p>}
          {!isLoading && (data ?? []).slice(0, 5).map((d) => (
            <button key={d.id} type="button" onClick={() => navigate(`/dupe/${d.id}`)} className="flex w-full items-center gap-3 border-b border-[var(--m-line)] px-4 py-3 text-left last:border-0 hover:bg-[var(--m-mist)]">
              <img src={d.original.image || "/placeholder.svg"} alt="" className="h-10 w-10 object-contain" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{label(d.original.brand, d.original.name)}</span>
                <span className="block truncate text-xs text-[var(--m-muted)]">Closest match: {label(d.dupe.brand, d.dupe.name)}</span>
              </span>
              <span className="text-xs font-semibold text-[var(--m-teal-dark)]">{d.similarityScore}%</span>
            </button>
          ))}
          {!isLoading && (data ?? []).length === 0 && <p className="px-4 py-3 text-sm">Nothing for "{debounced}" yet. Try just the brand name.</p>}
        </div>
      )}

      <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm">
        <span className="text-[var(--m-muted)]">Popular right now:</span>
        {brands.map((b) => (
          <button key={b} type="button" onClick={() => { setQ(b); setOpen(true); }} className="underline decoration-[var(--m-line-strong)] underline-offset-4 hover:text-[var(--m-teal)] hover:decoration-[var(--m-teal)]">
            {b}
          </button>
        ))}
      </p>
    </div>
  );
}

/* ── the one big number, taken from this week's top match ─────────────────────── */
function SavingsStat() {
  const { data } = useFeaturedDupes(1);
  const d = data?.[0] as Featured | undefined;
  if (!d || !d.savingsPercent) return null;
  const actives = (d.sharedActives ?? []).slice(0, 2).map((a) => a.replace(/-/g, " "));
  return (
    <Link to={`/dupe/${d.id}`} className="flex items-center gap-6 bg-white p-8 hover:bg-[var(--m-mist)]">
      <span className="text-[clamp(3rem,6vw,4.5rem)] font-medium leading-none tracking-[-0.04em] text-[var(--m-ink)]">{d.savingsPercent}%</span>
      <span className="max-w-xs text-sm leading-relaxed text-[var(--m-muted)]">
        less for {label(d.dupe.brand, d.dupe.name)} than {label(d.original.brand, d.original.name)}
        {actives.length > 0 && <>, with the same {actives.join(" and ")}</>}.
      </span>
    </Link>
  );
}

/* ── right column: photo with rotating notes ───────────────────────────────────── */
const NOTES = [
  "She reads the ingredient list, not the ad.",
  "Niacinamide works the same whether the bottle costs ₹600 or ₹6,000.",
  "Every match shows the shared ingredients, so you can check our work.",
];

function PhotoPanel() {
  const [n, setN] = useState(0);
  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-[420px] flex-1 overflow-hidden bg-[var(--m-teal-light)]">
        <img src="/home/browse-skin.jpg" alt="Close-up of moisturiser being smoothed onto a cheek" className="absolute inset-0 h-full w-full object-cover" />
        <Link to="/methodology" className="absolute right-5 top-5 rounded-full border border-[var(--m-ink)] bg-white px-4 py-2 text-sm font-medium hover:bg-[var(--m-mist)]">
          How we match
        </Link>
      </div>
      <div className="flex items-end justify-between gap-6 bg-white p-6">
        <p className="max-w-sm text-sm leading-relaxed text-[var(--m-ink)]" aria-live="polite">{NOTES[n]}</p>
        <RoundArrows
          onPrev={() => setN((v) => (v + NOTES.length - 1) % NOTES.length)}
          onNext={() => setN((v) => (v + 1) % NOTES.length)}
          prevLabel="Previous note"
          nextLabel="Next note"
        />
      </div>
    </div>
  );
}

const Hero = () => (
  <>
    <section className="mx-auto grid max-w-[1320px] gap-4 px-4 pb-4 pt-6 md:px-6 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <div className="relative flex-1 overflow-hidden bg-white p-8 md:p-12">
          <Orbit
            img="/home/cream-jar.jpg"
            alt="A hand holding an open jar of white face cream"
            notes={["“Chemical-free”? Busted.", "Actives, not logos", "Same formula, smaller price"]}
            className="max-w-full origin-top-left scale-[0.8] sm:scale-100"
          />
          <h1 className="mt-6 max-w-xl text-[clamp(2.8rem,5.6vw,4.8rem)] font-medium leading-[1] tracking-[-0.04em] text-[var(--m-ink)] sm:mt-10">
            Too smart to be sold.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--m-muted)]">
            Luxury look, half the price. Tell us the product you love and we'll find the cheaper one with the same formula inside.
          </p>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
            <div className="min-w-[260px] flex-1"><Search /></div>
            <DupeBadge />
          </div>
        </div>
        <SavingsStat />
      </div>
      <PhotoPanel />
    </section>

    {/* intro row from the previous hero */}
    <section className="mx-auto max-w-[1320px] px-4 md:px-6">
      <div className="grid gap-8 bg-white p-8 md:grid-cols-2 md:p-12">
        <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.05] tracking-[-0.035em]">
          Fake claims exposed.
          <span className="block text-[var(--m-teal)]">Real dupes found.</span>
        </h2>
        <div>
          <p className="max-w-md text-base leading-relaxed text-[var(--m-muted)]">
            We strip luxury skincare and makeup down to the formula, then find the dupe doing the same job for a fraction of the price.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Link to="/dupes" className="bg-[var(--m-deep)] px-5 py-3 text-sm font-medium text-white hover:bg-[var(--m-teal-dark)]">
              Find dupes
            </Link>
            <Link to="/browse?mode=products" className="border-b border-[var(--m-ink)] pb-0.5 text-sm font-medium hover:border-[var(--m-teal)] hover:text-[var(--m-teal)]">
              Browse products
            </Link>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default Hero;
