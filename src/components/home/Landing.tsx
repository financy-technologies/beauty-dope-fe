import { useCallback, useEffect, useRef, useState, type ReactNode, type TouchEvent as ReactTouchEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp, LayoutGrid, X } from "lucide-react";
import Hero from "./Hero";
import HowItWorks from "./HowItWorks";
import StartHere from "./StartHere";
import CategoryNav from "./CategoryNav";
import FeaturedProducts from "./FeaturedProducts";
import FeaturedDupes from "./FeaturedDupes";
import { Ghost } from "./PixelArt";

// ─── Slides ────────────────────────────────────────────────────────────────────
type Slide = { id: string; label: string; render: () => ReactNode };

const SLIDES: Slide[] = [
  { id: "home",       label: "Meet Dupey",       render: () => <Hero /> },
  { id: "how",        label: "How it works",     render: () => <HowItWorks /> },
  { id: "start",      label: "Start here",       render: () => <StartHere /> },
  { id: "categories", label: "Categories",       render: () => <CategoryNav /> },
  { id: "products",   label: "Popular products", render: () => <FeaturedProducts /> },
  { id: "dupes",      label: "Featured dupes",   render: () => <FeaturedDupes /> },
];
const LAST = SLIDES.length - 1;
const LOCK_MS = 750;

const isTypingTarget = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

const Landing = () => {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(() => {
    const n = Number(new URLSearchParams(window.location.search).get("slide"));
    return Number.isInteger(n) && n >= 0 && n <= LAST ? n : 0;
  });
  const [direction, setDirection] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(index);
  const lockedUntil = useRef(0);
  const touch = useRef<{ y: number; atTop: boolean; atBottom: boolean } | null>(null);
  indexRef.current = index;

  const go = useCallback((next: number) => {
    const target = Math.max(0, Math.min(LAST, next));
    if (target === indexRef.current) return;
    lockedUntil.current = Date.now() + LOCK_MS;
    setDirection(target > indexRef.current ? 1 : -1);
    setIndex(target);
    setMenuOpen(false);
  }, []);

  // Where is the active slide's own scroll position?
  const edges = () => {
    const el = scrollerRef.current;
    if (!el) return { atTop: true, atBottom: true };
    return {
      atTop: el.scrollTop <= 1,
      atBottom: el.scrollTop + el.clientHeight >= el.scrollHeight - 1,
    };
  };

  // Should a gesture in `dir` change slide (vs. scroll inside it / the page)?
  const shouldTurn = (dir: 1 | -1, atTop: boolean, atBottom: boolean) => {
    if (window.scrollY > 2) return false;                 // page scrolled down to the footer
    if (dir > 0 && (!atBottom || indexRef.current === LAST)) return false;
    if (dir < 0 && (!atTop || indexRef.current === 0)) return false;
    return true;
  };

  // Mouse wheel / trackpad
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onWheel = (e: WheelEvent) => {
      if (menuOpen || Math.abs(e.deltaY) < 6) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const { atTop, atBottom } = edges();
      if (!shouldTurn(dir, atTop, atBottom)) return;
      e.preventDefault();
      if (Date.now() < lockedUntil.current) return;
      go(indexRef.current + dir);
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [go, menuOpen]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenuOpen(false); return; }
      if (menuOpen || isTypingTarget(e.target) || window.scrollY > 2) return;
      const nextKeys = ["ArrowDown", "PageDown", "ArrowRight"];
      const prevKeys = ["ArrowUp", "PageUp", "ArrowLeft"];
      if (![...nextKeys, ...prevKeys].includes(e.key)) return;
      const dir = nextKeys.includes(e.key) ? 1 : -1;
      // Up/Down still scroll inside a tall slide first
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const { atTop, atBottom } = edges();
        if (!shouldTurn(dir, atTop, atBottom)) return;
      }
      if ((dir > 0 && indexRef.current === LAST) || (dir < 0 && indexRef.current === 0)) return;
      e.preventDefault();
      go(indexRef.current + dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, menuOpen]);

  // Touch swipe
  const onTouchStart = (e: ReactTouchEvent) => {
    touch.current = { y: e.touches[0].clientY, ...edges() };
  };
  const onTouchEnd = (e: ReactTouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start || menuOpen) return;
    const dy = start.y - e.changedTouches[0].clientY;
    if (Math.abs(dy) < 60) return;
    const dir = dy > 0 ? 1 : -1;
    if (shouldTurn(dir, start.atTop, start.atBottom)) go(indexRef.current + dir);
  };

  // New slide always starts at its top
  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0 });
  }, [index]);

  // Pixel-y transition: a quick stepped slide
  const variants = reduce
    ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        enter: (d: number) => ({ opacity: 0, y: d * 60 }),
        center: { opacity: 1, y: 0 },
        exit: (d: number) => ({ opacity: 0, y: d * -60 }),
      };

  return (
    <div
      ref={rootRef}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="px-grid-bg relative h-[calc(100svh-65px)] min-h-[560px] overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Skinevora introduction"
    >
      {/* progress bar — pixel segments */}
      <div className="absolute inset-x-0 top-0 z-30 flex h-[5px] gap-[3px] px-0">
        {SLIDES.map((s, i) => (
          <span key={s.id} className={`flex-1 transition-colors duration-300 ${i <= index ? "bg-[hsl(var(--pink))]" : "bg-[hsl(var(--pink-pale))]"}`} />
        ))}
      </div>

      {/* top-left: all slides */}
      <button
        type="button"
        onClick={() => setMenuOpen(true)}
        className="px-label absolute left-4 top-4 z-30 flex items-center gap-2 text-[hsl(var(--ink))]/70 hover:text-[hsl(var(--pink-deep))] md:left-6"
      >
        <LayoutGrid className="h-3.5 w-3.5" /> All slides
      </button>

      {/* top-right: counter + label */}
      <div className="px-label absolute right-4 top-4 z-30 text-right md:right-6" aria-live="polite">
        <span className="text-[hsl(var(--ink))]">{String(index + 1).padStart(2, "0")}</span>
        <span className="text-[hsl(var(--ink))]/40"> / {String(SLIDES.length).padStart(2, "0")}</span>
        <span className="ml-2 hidden text-[hsl(var(--pink-deep))] sm:inline">· {SLIDES[index].label}</span>
      </div>

      {/* slides */}
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={SLIDES[index].id}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${SLIDES.length}: ${SLIDES[index].label}`}
        >
          <div ref={scrollerRef} className="h-full overflow-y-auto overscroll-contain [scrollbar-width:thin]">
            <div className={`flex min-h-full flex-col ${index === 0 ? "pt-2" : "justify-center pb-20 pt-12"}`}>
              {SLIDES[index].render()}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* right: pixel dot navigation */}
      <nav className="absolute right-3 top-1/2 z-30 hidden -translate-y-1/2 md:flex flex-col items-end gap-2.5 md:right-6" aria-label="Slides">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => go(i)}
            className="group flex items-center gap-2"
            aria-label={`Go to slide ${i + 1}: ${s.label}`}
            aria-current={i === index ? "step" : undefined}
          >
            <span className="px-label pointer-events-none hidden bg-white px-1 text-[10px] text-[hsl(var(--ink))] opacity-0 transition-opacity group-hover:opacity-100 md:inline">
              {s.label}
            </span>
            <span
              className={`block border-2 border-[hsl(var(--ink))] transition-all ${
                i === index ? "h-5 w-2.5 bg-[hsl(var(--pink))]" : "h-2.5 w-2.5 bg-white group-hover:bg-[hsl(var(--pink-soft))]"
              }`}
            />
          </button>
        ))}
      </nav>

      {/* bottom: prev / next (the first slide ends in the pink band, so it gets a light button) */}
      <div className="absolute inset-x-0 bottom-4 z-30 flex items-center justify-center gap-3">
        {index > 0 && (
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="grid h-10 w-10 place-items-center border-[3px] border-[hsl(var(--ink))] bg-white shadow-[3px_3px_0_0_hsl(var(--ink))] hover:bg-[hsl(var(--pink-pale))]"
            aria-label="Previous slide"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
        )}
        {index < LAST ? (
          <button type="button" onClick={() => go(index + 1)} className="px-btn h-10 px-4 text-sm">
            Next: {SLIDES[index + 1].label} <ChevronDown className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: rootRef.current!.offsetHeight, behavior: reduce ? "auto" : "smooth" })}
            className="px-btn h-10 px-4 text-sm"
          >
            More below <ChevronDown className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* all-slides overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-grid-bg absolute inset-0 z-40 overflow-y-auto px-4 py-16"
            role="dialog"
            aria-label="All slides"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center border-[3px] border-[hsl(var(--ink))] bg-white hover:bg-[hsl(var(--pink-pale))] md:right-6"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto max-w-4xl">
              <div className="mb-8 flex items-center justify-center gap-3">
                <Ghost className="w-12" />
                <p className="font-pixel text-3xl font-bold">Where to?</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {SLIDES.map((s, i) => (
                  <motion.button
                    key={s.id}
                    type="button"
                    onClick={() => go(i)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={`px-box px-box-hover p-5 text-left ${i === index ? "bg-[hsl(var(--pink-pale))]" : ""}`}
                  >
                    <span className="px-label text-[hsl(var(--pink-deep))]">{String(i + 1).padStart(2, "0")}</span>
                    <span className="mt-1 block font-pixel text-2xl font-bold">{s.label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Landing;
