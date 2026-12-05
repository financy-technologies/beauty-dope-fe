import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import { useSearchDupes } from "@/hooks/api/useSearch";
import { useProductSearch, useTopBrands } from "@/hooks/api/useProductDetail";
import { formatPrice, productLabel } from "./price";

const FALLBACK_BRANDS = ["Charlotte Tilbury", "Estée Lauder", "La Mer", "Clinique", "MAC", "Drunk Elephant"];

type Mode = "dupes" | "products";

const HeroSearch = () => {
  const [mode, setMode] = useState<Mode>("dupes");
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const { data: topBrands } = useTopBrands(8);
  const brands = topBrands && topBrands.length > 0 ? topBrands.slice(0, 6) : FALLBACK_BRANDS;

  const { data: dupes, isLoading: dupesLoading } = useSearchDupes(debounced);
  const { data: products, isLoading: productsLoading } = useProductSearch(debounced);
  const searching = debounced.length >= 2;
  const loading = searching && (dupesLoading || productsLoading);

  const dupeRows = mode === "dupes" ? (dupes ?? []).slice(0, 4) : [];
  const productRows = (products ?? []).slice(0, mode === "products" ? 6 : 3);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const change = (v: string) => {
    setQuery(v);
    setFocused(-1);
    setOpen(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDebounced(v.trim()), 300);
  };

  const submit = useCallback(() => {
    setOpen(false);
    const q = query.trim();
    const base = mode === "products" ? "/browse?mode=products" : "/browse";
    if (!q) return navigate(base);
    navigate(`${base}${base.includes("?") ? "&" : "?"}q=${encodeURIComponent(q)}`);
  }, [mode, navigate, query]);

  const pickBrand = (b: string) => {
    setQuery(b);
    setDebounced(b);
    setOpen(true);
    inputRef.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" && dupeRows.length) {
      e.preventDefault();
      setFocused((i) => Math.min(i + 1, dupeRows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocused((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (focused >= 0 && dupeRows[focused]) navigate(`/dupe/${dupeRows[focused].id}`);
      else submit();
    }
  };

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      onClick={() => { setMode(m); inputRef.current?.focus(); }}
      className={`pb-1 text-sm font-semibold transition-colors ${
        mode === m ? "border-b-2 border-[var(--cf-ink)] text-[var(--cf-ink)]" : "border-b-2 border-transparent text-[var(--cf-ink-soft)] hover:text-[var(--cf-ink)]"
      }`}
      aria-pressed={mode === m}
    >
      {label}
    </button>
  );

  return (
    <div className="w-full max-w-xl">
      <div className="mb-3 flex gap-5">
        {tab("dupes", "Find a dupe")}
        {tab("products", "Look up a product")}
      </div>

      <div ref={boxRef} className="relative">
        <form
          onSubmit={(e) => { e.preventDefault(); submit(); }}
          className="flex items-stretch border-2 border-[var(--cf-ink)] bg-white focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--cf-pink)]"
        >
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => change(e.target.value)}
            onFocus={() => setOpen(true)}
            onKeyDown={onKey}
            placeholder={mode === "dupes" ? "The product you love, e.g. Estée Lauder ANR" : "Search a product or brand"}
            aria-label={mode === "dupes" ? "Find a dupe" : "Look up a product"}
            autoComplete="off"
            spellCheck={false}
            className="h-14 min-w-0 flex-1 bg-transparent px-4 text-base text-[var(--cf-ink)] placeholder:text-[var(--cf-ink-soft)] focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => change("")} className="px-2 text-[var(--cf-ink-soft)] hover:text-[var(--cf-ink)]" aria-label="Clear search">
              <X className="h-4 w-4" />
            </button>
          )}
          <button type="submit" className="flex shrink-0 items-center gap-2 bg-[var(--cf-pink)] px-5 text-sm font-bold text-white hover:bg-[var(--cf-ink)]">
            <span className="hidden sm:inline">{mode === "dupes" ? "Find dupes" : "Search"}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </form>

        {open && searching && (
          <div className="absolute inset-x-0 top-[calc(100%+6px)] z-40 max-h-[26rem] overflow-y-auto border-2 border-[var(--cf-ink)] bg-white text-left">
            {loading && <p className="px-4 py-4 text-sm text-[var(--cf-ink-soft)]">Looking…</p>}

            {!loading && dupeRows.map((d, i) => (
              <button
                key={d.id}
                type="button"
                onClick={() => navigate(`/dupe/${d.id}`)}
                className={`flex w-full items-center gap-3 border-b border-[var(--cf-line)] px-4 py-3 text-left ${focused === i ? "bg-[var(--cf-pink-tint)]" : "hover:bg-[var(--cf-pink-tint)]"}`}
              >
                <img src={d.original.image || "/placeholder.svg"} alt="" className="h-11 w-11 shrink-0 bg-white object-contain" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{productLabel(d.original.brand, d.original.name)}</span>
                  <span className="block truncate text-xs text-[var(--cf-ink-soft)]">dupe: {productLabel(d.dupe.brand, d.dupe.name)}</span>
                </span>
                <span className="shrink-0 text-right text-xs font-bold">
                  <span className="block text-[var(--cf-pink-text)]">{d.similarityScore}% match</span>
                  {d.savingsPercent > 0 && <span className="block text-[var(--cf-ink-soft)]">save {d.savingsPercent}%</span>}
                </span>
              </button>
            ))}

            {!loading && productRows.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => navigate(`/product/${p.id}`)}
                className="flex w-full items-center gap-3 border-b border-[var(--cf-line)] px-4 py-2.5 text-left hover:bg-[var(--cf-pink-tint)]"
              >
                <img src={p.imageUrl || "/placeholder.svg"} alt="" className="h-9 w-9 shrink-0 bg-white object-contain" />
                <span className="min-w-0 flex-1 truncate text-sm">{productLabel(p.brand, p.name)}</span>
                <span className="shrink-0 text-xs text-[var(--cf-ink-soft)]">{formatPrice(p)}</span>
              </button>
            ))}

            {!loading && dupeRows.length === 0 && productRows.length === 0 && (
              <p className="px-4 py-5 text-sm">
                Nothing yet for "{debounced}". Try the brand name on its own.
              </p>
            )}

            {!loading && (dupeRows.length > 0 || productRows.length > 0) && (
              <button type="button" onClick={submit} className="flex w-full items-center justify-between px-4 py-3 text-sm font-bold hover:bg-[var(--cf-pink-tint)]">
                See everything for "{debounced}" <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      <p className="mt-4 text-sm leading-7 text-[var(--cf-ink-soft)]">
        <span className="mr-2">People are checking</span>
        {brands.map((b, i) => (
          <span key={b}>
            <button type="button" onClick={() => pickBrand(b)} className="font-semibold text-[var(--cf-ink)] underline decoration-[var(--cf-pink)] decoration-2 underline-offset-4 hover:text-[var(--cf-pink-text)]">
              {b}
            </button>
            {i < brands.length - 1 && <span className="mx-1.5">/</span>}
          </span>
        ))}
      </p>
    </div>
  );
};

export default HeroSearch;
