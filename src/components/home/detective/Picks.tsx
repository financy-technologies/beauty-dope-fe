import { useRef, useState } from "react";
import { MostLoved, WeeklyDupes } from "./Sections";

// One frame, two sides, like the label/method frame: this week's dupes first,
// the most-loved products a tap away. Animations: .dt-reveal / .dt-return in index.css.
type Side = "dupes" | "products";

const SIDES: { id: Side; label: string }[] = [
  { id: "dupes", label: "This week's dupes" },
  { id: "products", label: "Most-loved products" },
];

const Picks = () => {
  const [side, setSide] = useState<Side>("dupes");
  const [touched, setTouched] = useState(false);
  const frameRef = useRef<HTMLElement>(null);

  const go = (next: Side) => {
    if (next === side) return;
    setTouched(true);
    setSide(next);
    const top = frameRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + top - 80, behavior: smooth ? "smooth" : "auto" });
    }
  };

  return (
    <section ref={frameRef} id="picks" className="sv-section mx-auto max-w-[88rem] scroll-mt-24 px-4 md:px-10">
      <div className="mb-10 border-b-[1.5px] border-[var(--dt-ink)]">
        <div className="flex gap-8" role="tablist" aria-label="Dupes and products">
          {SIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              id={`picks-tab-${s.id}`}
              aria-selected={side === s.id}
              aria-controls="picks-panel"
              tabIndex={side === s.id ? 0 : -1}
              onClick={() => go(s.id)}
              onKeyDown={(e) => {
                // arrow keys move between the two tabs (WAI-ARIA tabs pattern)
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const next = SIDES[(i + (e.key === "ArrowRight" ? 1 : SIDES.length - 1)) % SIDES.length];
                go(next.id);
                document.getElementById(`picks-tab-${next.id}`)?.focus();
              }}
              className={`-mb-[1.5px] min-h-12 border-b-[3px] pb-2 text-base font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-cobalt)] ${
                side === s.id ? "border-[var(--dt-cobalt)] text-[var(--dt-ink)]" : "border-transparent text-ink/60 hover:text-[var(--dt-ink)]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div
        key={side}
        id="picks-panel"
        role="tabpanel"
        aria-labelledby={`picks-tab-${side}`}
        className={touched ? (side === "products" ? "dt-reveal" : "dt-return") : undefined}
      >
        {side === "dupes" ? <WeeklyDupes /> : <MostLoved />}
      </div>
    </section>
  );
};

export default Picks;
