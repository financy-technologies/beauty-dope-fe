import { useEffect, useRef, useState, useCallback } from "react";
import { Search, Zap, X, ArrowRight, TrendingUp, Layers, Package, FlaskConical, PiggyBank } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { useSearchDupes } from "@/hooks/api/useSearch";
import { useProductSearch, useTopBrands } from "@/hooks/api/useProductDetail";
import type { DupeWithProducts } from "@/types/api";
import { Ghost, Heart, Sparkle, Tree, Flag, Hill, Cloud, Bubble, PixelEdge } from "./PixelArt";

// ─── Constants ─────────────────────────────────────────────────────────────────
// Feature cards on the pink band
const FEATURES = [
  { icon: Search,       title: "Find dupes",    text: "Search any luxury product and get its ingredient twin.", to: "/browse" },
  { icon: FlaskConical, title: "Read formulas", text: "Paste an ingredient list and see what it really does.",  to: "/ingredient-analyzer" },
  { icon: PiggyBank,    title: "Save more",     text: "Same actives, smaller price tag. Up to 80% less.",       to: "/browse?sort=trending" },
];

const FALLBACK_BRANDS = ["Charlotte Tilbury", "Drunk Elephant", "La Mer", "Tom Ford", "Tatcha", "NARS"];

const CATEGORIES = [
  { label: "Skincare",  href: "/browse?category=skin", emoji: "🧴" },
  { label: "Makeup",    href: "/browse?category=makeup",   emoji: "💄" },
  { label: "Trending",  href: "/browse?sort=trending",     emoji: "🔥" },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
function Pill({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-none border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
    >
      {children}
    </button>
  );
}

function SimilarityBadge({ score }: { score: number }) {
  const color =
    score >= 90 ? "bg-emerald-100 text-emerald-700 border-emerald-200" :
    score >= 75 ? "bg-primary/10 text-primary border-primary/20" :
                  "bg-amber-100 text-amber-700 border-amber-200";
  return (
    <span className={`rounded-none border px-2 py-0.5 text-[10px] font-semibold leading-none ${color}`}>
      {score}% match
    </span>
  );
}

function SavingsBadge({ pct }: { pct: number }) {
  return (
    <span className="rounded-none bg-rose-100 border border-rose-200 px-2 py-0.5 text-[10px] font-semibold leading-none text-rose-700">
      Save {pct}%
    </span>
  );
}

// ─── Suggestion item ───────────────────────────────────────────────────────────
function SuggestionItem({
  dupe,
  isFocused,
  onClick,
}: {
  dupe: DupeWithProducts;
  isFocused: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
        isFocused ? "bg-primary/8" : "hover:bg-muted/60"
      }`}
    >
      {/* Thumbnail */}
      <div className="relative flex-shrink-0">
        <img
          src={dupe.original.image || "/placeholder.svg"}
          alt={dupe.original.name}
          className="h-10 w-10 rounded-lg object-cover bg-muted"
          onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
        />
        <img
          src={dupe.dupe.image || "/placeholder.svg"}
          alt={dupe.dupe.name}
          className="h-7 w-7 rounded-lg object-cover bg-muted border-2 border-background absolute -bottom-1.5 -right-1.5"
          onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
        />
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate leading-tight">
              {dupe.original.brand} {dupe.original.name}
            </p>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              Dupe: <span className="text-foreground/80">{dupe.dupe.brand} {dupe.dupe.name}</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <SimilarityBadge score={dupe.similarityScore} />
            {dupe.savingsPercent > 0 && <SavingsBadge pct={dupe.savingsPercent} />}
          </div>
        </div>
      </div>
    </button>
  );
}

// ─── Skeleton row ──────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="h-10 w-10 rounded-lg bg-muted animate-pulse flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-2/3 rounded bg-muted animate-pulse" />
        <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
      </div>
      <div className="h-5 w-16 rounded-full bg-muted animate-pulse" />
    </div>
  );
}

// ─── Product suggestion item ───────────────────────────────────────────────────
function ProductSuggestionItem({
  product,
  onClick,
}: {
  product: { id: string; name: string; brand: string; price: number; imageUrl?: string; normalizedPriceInr?: number; currency?: string };
  onClick: () => void;
}) {
  const price = product.currency === 'USD'
    ? `$${product.price.toLocaleString()}`
    : `₹${Math.round(product.normalizedPriceInr ?? product.price).toLocaleString('en-IN')}`;
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted/60"
    >
      <div className="h-9 w-9 rounded-lg bg-muted overflow-hidden shrink-0 flex items-center justify-center">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }} />
        ) : (
          <Package className="h-4 w-4 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate leading-tight">{product.brand} {product.name}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{price}</p>
      </div>
      <span className="text-[10px] font-semibold rounded-none bg-secondary text-secondary-foreground px-2 py-0.5 shrink-0">Product</span>
    </button>
  );
}

// ─── Suggestions dropdown ──────────────────────────────────────────────────────
function SuggestionsDropdown({
  query,
  dupeResults,
  productResults,
  isLoading,
  focusedIndex,
  searchMode,
  popularBrands,
  onSelectDupe,
  onSelectProduct,
  onBrandClick,
}: {
  query: string;
  dupeResults: DupeWithProducts[] | undefined;
  productResults: { id: string; name: string; brand: string; price: number; imageUrl?: string; normalizedPriceInr?: number; currency?: string }[] | undefined;
  isLoading: boolean;
  popularBrands: string[];
  focusedIndex: number;
  searchMode: "dupes" | "products";
  onSelectDupe: (id: string) => void;
  onSelectProduct: (id: string) => void;
  onBrandClick: (brand: string) => void;
}) {
  const navigate = useNavigate();
  const trimmed = query.trim();
  const isSearching = trimmed.length >= 2;
  // In products mode, prioritize product results; in dupes mode prioritize dupe results
  const hasDupes = searchMode !== "products" && (dupeResults?.length ?? 0) > 0;
  const hasProducts = (productResults?.length ?? 0) > 0;
  const hasAny = hasDupes || hasProducts;

  return (
    <motion.div
      key="dropdown"
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 rounded-none border-[3px] border-[hsl(var(--ink))] bg-card text-left text-foreground shadow-elevated overflow-hidden"
    >
      {/* ── Idle / short query: popular + categories ────────── */}
      {!isSearching && (
        <>
          <div className="px-4 pt-4 pb-2">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-2.5 flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3" /> Popular brands
            </p>
            <div className="flex flex-wrap gap-1.5">
              {popularBrands.map((b) => (
                <Pill key={b} onClick={() => onBrandClick(b)}>{b}</Pill>
              ))}
            </div>
          </div>

          <div className="border-t border-border px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-2.5 flex items-center gap-1.5">
              <Layers className="h-3 w-3" /> Browse by category
            </p>
            <div className="flex gap-2">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.href}
                  to={c.href}
                  className="flex-1 rounded-none border border-border bg-muted/40 px-3 py-2 text-center text-xs font-medium text-foreground hover:border-primary/30 hover:bg-primary/5 hover:text-primary transition-colors"
                >
                  <span className="block text-base mb-0.5">{c.emoji}</span>
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── Loading skeletons ────────────────────────────────── */}
      {isSearching && isLoading && (
        <div className="py-1">
          <p className="px-4 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Searching…
          </p>
          {[0, 1, 2].map((i) => <SkeletonRow key={i} />)}
        </div>
      )}

      {/* ── Results ──────────────────────────────────────────── */}
      {isSearching && !isLoading && hasAny && (
        <div className="max-h-96 overflow-y-auto">
          {/* Dupes section */}
          {hasDupes && (
            <>
              <div className="px-4 py-2 bg-muted/30 border-b border-border">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                  <Zap className="h-3 w-3 text-primary" /> Dupe matches
                </p>
              </div>
              <div className="divide-y divide-border/60">
                {dupeResults!.slice(0, 4).map((dupe, i) => (
                  <SuggestionItem
                    key={dupe.id}
                    dupe={dupe}
                    isFocused={focusedIndex === i}
                    onClick={() => onSelectDupe(dupe.id)}
                  />
                ))}
              </div>
            </>
          )}

          {/* Products section */}
          {hasProducts && (
            <>
              <div className="px-4 py-2 bg-muted/30 border-t border-b border-border">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                  <Package className="h-3 w-3 text-primary" /> Individual products
                </p>
              </div>
              <div className="divide-y divide-border/60">
                {productResults!.slice(0, 4).map((product) => (
                  <ProductSuggestionItem
                    key={product.id}
                    product={product}
                    onClick={() => onSelectProduct(product.id)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Footer CTA when we have results */}
      {isSearching && !isLoading && hasAny && (
        <div className="border-t border-border px-4 py-2.5">
          <button
            type="button"
            onClick={() => navigate(
              searchMode === "products"
                ? `/browse?mode=products&q=${encodeURIComponent(trimmed)}`
                : `/browse?q=${encodeURIComponent(trimmed)}`
            )}
            className="w-full flex items-center justify-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-2 py-0.5"
          >
            View all results for "{trimmed}"
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ── No results ───────────────────────────────────────── */}
      {isSearching && !isLoading && !hasAny && (
        <div className="px-4 py-8 text-center">
          <p className="text-sm font-medium text-foreground mb-1">No results found for "{trimmed}"</p>
          <p className="text-xs text-muted-foreground mb-4">
            Try a different brand name or browse all categories.
          </p>
          <button
            type="button"
            onClick={() => navigate("/browse?mode=products")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-2"
          >
            Browse all products <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </motion.div>
  );
}

// ─── Hero ──────────────────────────────────────────────────────────────────────
const Hero = () => {
  const [searchQuery, setSearchQuery]   = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isOpen, setIsOpen]             = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [searchMode, setSearchMode]     = useState<"dupes" | "products">("dupes");
  const debounceRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef     = useRef<HTMLInputElement>(null);
  const navigate     = useNavigate();

  const { data: topBrandsData } = useTopBrands(12);
  const popularBrands = (topBrandsData && topBrandsData.length > 0) ? topBrandsData : FALLBACK_BRANDS;

  const { data: dupeResults, isLoading: dupesLoading } = useSearchDupes(debouncedQuery);
  const { data: productResults, isLoading: productsLoading } = useProductSearch(debouncedQuery);
  const isLoading = dupesLoading || productsLoading;

  // Debounce the API query (300ms)
  const handleChange = (value: string) => {
    setSearchQuery(value);
    setFocusedIndex(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedQuery(value.trim());
    }, 300);
  };

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;
    const count = Math.min((dupeResults?.length ?? 0) + (productResults?.length ?? 0), 8);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((i) => Math.min(i + 1, count - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (focusedIndex >= 0 && dupeResults?.[focusedIndex]) {
        handleSelectDupe(dupeResults[focusedIndex].id);
      } else {
        handleSubmit();
      }
    }
  };

  const handleSelectDupe = useCallback((id: string) => {
    setIsOpen(false);
    navigate(`/dupe/${id}`);
  }, [navigate]);

  const handleSelectProduct = useCallback((id: string) => {
    setIsOpen(false);
    navigate(`/product/${id}`);
  }, [navigate]);

  const handleBrandClick = useCallback((brand: string) => {
    setSearchQuery(brand);
    setDebouncedQuery(brand);
    setIsOpen(true);
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    setIsOpen(false);
    const q = searchQuery.trim();
    if (searchMode === "products") {
      navigate(q ? `/browse?mode=products&q=${encodeURIComponent(q)}` : "/browse?mode=products");
    } else {
      navigate(q ? `/browse?q=${encodeURIComponent(q)}` : "/browse");
    }
  };

  const handleClear = () => {
    setSearchQuery("");
    setDebouncedQuery("");
    setFocusedIndex(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    inputRef.current?.focus();
  };

  const tabBtn = (active: boolean) =>
    `flex items-center gap-1.5 border-2 px-3 py-1 font-pixel text-sm font-semibold transition-colors ${
      active
        ? "border-[hsl(var(--ink))] bg-[hsl(var(--ink))] text-white"
        : "border-transparent text-[hsl(var(--ink))]/60 hover:text-[hsl(var(--ink))]"
    }`;

  return (
    <section className="relative flex flex-1 flex-col overflow-hidden">
      {/* pixel clouds */}
      <Cloud className="pointer-events-none absolute left-[4%] top-6 w-28 opacity-90 sm:w-36" />
      <Cloud className="pointer-events-none absolute left-[16%] top-24 hidden w-20 sm:block" />
      <Cloud className="pointer-events-none absolute right-[6%] top-10 w-24 sm:w-32" />

      <div className="container relative flex-1 px-4 pt-8 text-center md:px-6 md:pt-6">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="font-pixel text-5xl font-bold leading-[0.95] text-[hsl(var(--ink))] sm:text-6xl"
        >
          Small prices.
          <br />
          Big glow.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mx-auto mt-3 max-w-md font-mono-px text-xs leading-relaxed text-[hsl(var(--ink))]/70 sm:text-sm"
        >
          Dupey is your beauty-dupe buddy. Name any luxury product and get its ingredient twin — for way less.
        </motion.p>

        {/* ── Pixel scene ───────────────────────────────────── */}
        <div className="relative mx-auto mt-2 h-[180px] max-w-5xl sm:h-[200px]" aria-hidden="true">
          {/* ground line */}
          <div className="absolute inset-x-0 bottom-3 h-[6px] bg-[hsl(var(--pink-soft))]" />
          <div className="absolute inset-x-[10%] bottom-0 h-[6px] bg-[hsl(var(--pink-pale))]" />

          {/* left grove */}
          <Tree className="absolute bottom-3 left-[2%] w-16 sm:w-24" />
          <Tree className="absolute bottom-3 left-[11%] w-12 sm:w-[4.5rem]" />
          <Tree className="absolute bottom-3 left-[18%] hidden w-9 sm:block" />
          <Sparkle className="absolute left-[24%] top-6 w-4 sm:w-5" />
          <Heart className="absolute left-[30%] top-0 w-5 sm:w-6" />

          {/* right hill with flag */}
          <Hill className="absolute bottom-3 right-0 w-48 sm:w-72" />
          <Tree className="absolute bottom-[1.6rem] right-[3%] w-12 sm:bottom-9 sm:w-20" />
          <Tree className="absolute bottom-3 right-[22%] hidden w-10 sm:block" />
          <Flag className="absolute bottom-[3.4rem] right-[13%] w-6 sm:bottom-[5.2rem] sm:w-8" />
          <Sparkle className="absolute right-[28%] top-2 w-5 sm:w-6" color="#ffc4e1" />
          <Sparkle className="absolute right-[38%] top-14 hidden w-3 sm:block" />

          {/* Dupey + bubble */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 160, damping: 12, delay: 0.3 }}
            >
              <div className="px-bob">
                <Ghost className="w-28 drop-shadow-[4px_4px_0_hsl(var(--pink-soft))] sm:w-36" />
              </div>
            </motion.div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.8 }}
              className="absolute -right-14 -top-6 origin-bottom-left sm:-right-16"
            >
              <Bubble className="w-11 sm:w-14" />
            </motion.div>
            {/* surprise lines */}
            <span className="absolute -left-5 top-3 block h-1 w-3 rotate-[-30deg] bg-[hsl(var(--pink))]" />
            <span className="absolute -left-6 top-8 block h-1 w-3 bg-[hsl(var(--pink))]" />
          </div>
        </div>

        {/* ── Ask Dupey (search) ────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative z-20 mx-auto mt-3 max-w-xl text-left"
        >
          <div className="mb-2 flex justify-center gap-1">
            <button type="button" onClick={() => { setSearchMode("dupes"); inputRef.current?.focus(); }} className={tabBtn(searchMode === "dupes")}>
              <Zap className="h-3.5 w-3.5" /> Find dupes
            </button>
            <button type="button" onClick={() => { setSearchMode("products"); inputRef.current?.focus(); }} className={tabBtn(searchMode === "products")}>
              <Package className="h-3.5 w-3.5" /> Browse products
            </button>
          </div>

          <div ref={containerRef} className="relative">
            <div className="flex items-center border-[3px] border-[hsl(var(--pink))] bg-white p-1.5 shadow-[4px_4px_0_0_hsl(var(--pink-soft))]">
              <Sparkle className="ml-2 w-4 shrink-0" />
              <Input
                ref={inputRef}
                type="text"
                placeholder={searchMode === "dupes" ? "Ask Dupey for any product's dupe…" : "Ask Dupey for a product or brand…"}
                value={searchQuery}
                onChange={(e) => handleChange(e.target.value)}
                onFocus={() => setIsOpen(true)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label="Search products"
                className="h-11 flex-1 rounded-none border-0 bg-transparent px-3 font-mono-px text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="mr-1 p-1 text-[hsl(var(--ink))]/50 hover:text-[hsl(var(--ink))]"
                  aria-label="Clear"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleSubmit}
                className="grid h-11 w-12 shrink-0 place-items-center bg-[hsl(var(--pink))] text-white transition-colors hover:bg-[hsl(var(--pink-deep))]"
                aria-label={searchMode === "dupes" ? "Find dupes" : "Browse products"}
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
            <AnimatePresence>
              {isOpen && (
                <SuggestionsDropdown
                  query={searchQuery}
                  dupeResults={dupeResults}
                  productResults={productResults as any}
                  isLoading={isLoading}
                  focusedIndex={focusedIndex}
                  searchMode={searchMode}
                  popularBrands={popularBrands}
                  onSelectDupe={handleSelectDupe}
                  onSelectProduct={handleSelectProduct}
                  onBrandClick={handleBrandClick}
                />
              )}
            </AnimatePresence>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <span className="px-label mr-1 text-[hsl(var(--ink))]/50">try</span>
            {popularBrands.slice(0, 5).map((brand) => (
              <button key={brand} type="button" onClick={() => handleBrandClick(brand)} className="px-chip px-2 py-0.5 text-xs">
                {brand}
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Pink band with feature cards ────────────────────── */}
      <div className="relative mt-6">
        <PixelEdge className="block h-4 w-full sm:h-5" />
        <div className="bg-[hsl(var(--pink))] pb-[4.5rem] pt-3">
          {/* scattered pixel dots */}
          <span className="absolute left-[4%] top-12 h-2 w-2 bg-white/70" />
          <span className="absolute left-[8%] top-24 h-1.5 w-1.5 bg-white/50" />
          <span className="absolute right-[5%] top-16 h-2 w-2 bg-white/70" />
          <div className="container px-4 md:px-6">
            <p className="px-label text-center text-white">built for real skin</p>
            <div className="mx-auto mt-4 grid max-w-5xl gap-4 sm:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text, to }) => (
                <Link key={title} to={to} className="px-box group flex gap-3 p-4 text-left">
                  <span className="grid h-10 w-10 shrink-0 place-items-center border-2 border-[hsl(var(--ink))] bg-[hsl(var(--pink-pale))]">
                    <Icon className="h-5 w-5 text-[hsl(var(--ink))]" />
                  </span>
                  <span>
                    <span className="block font-pixel text-lg font-bold leading-tight">{title}</span>
                    <span className="mt-0.5 block font-mono-px text-[11px] leading-snug text-[hsl(var(--ink))]/70">{text}</span>
                    <span className="mt-1.5 inline-flex items-center gap-1 font-mono-px text-[11px] font-bold text-[hsl(var(--pink-deep))] group-hover:underline">
                      Learn more <ArrowRight className="h-3 w-3" />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
