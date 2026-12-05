import { ArrowLeft, ArrowRight } from "lucide-react";

/** The round prev / next buttons from the reference layouts. */
export function RoundArrows({ onPrev, onNext, prevLabel, nextLabel }: { onPrev: () => void; onNext: () => void; prevLabel: string; nextLabel: string }) {
  const base = "grid h-10 w-10 place-items-center rounded-full border border-[var(--m-ink)] transition-colors";
  return (
    <div className="flex gap-2">
      <button type="button" onClick={onPrev} aria-label={prevLabel} className={`${base} text-[var(--m-ink)] hover:bg-[var(--m-teal-light)]`}>
        <ArrowLeft className="h-4 w-4" />
      </button>
      <button type="button" onClick={onNext} aria-label={nextLabel} className={`${base} bg-[var(--m-ink)] text-white hover:bg-[var(--m-teal-dark)]`}>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
