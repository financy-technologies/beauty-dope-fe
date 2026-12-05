import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Shuffle } from "lucide-react";
import { MODES, type Mode } from "./startHereData";

// "Not sure what to search?" — pick what's bugging you, get a one-liner,
// the ingredients that actually work, and a route to dupes.
const StartHere = () => {
  const [mode, setMode] = useState<Mode>("skin goal");
  const [idx, setIdx] = useState<number | null>(null);
  const picks = MODES[mode].picks;
  const pick = idx == null ? null : picks[idx];

  const surprise = () => {
    let n = Math.floor(Math.random() * picks.length);
    if (n === idx) n = (n + 1) % picks.length;
    setIdx(n);
  };

  return (
    <section className="mx-auto max-w-[1320px] px-4 pt-4 md:px-6">
      <div className="grid gap-10 bg-[var(--m-deep)] p-8 text-white md:p-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm text-white/80">Not sure what to search? Start here.</p>
          <h2 className="mt-3 text-[clamp(2.2rem,4.4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.04em]">{MODES[mode].ask}</h2>

          <div className="mt-8 inline-flex rounded-full border border-white/40 p-1" role="tablist" aria-label="Browse by">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => { setMode(m); setIdx(null); }}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${mode === m ? "bg-white text-[var(--m-deep)]" : "text-white hover:bg-white/10"}`}
              >
                by {m}
              </button>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {picks.map((p, i) => (
              <button
                key={`${mode}-${p.label}`}
                type="button"
                aria-pressed={idx === i}
                onClick={() => setIdx(idx === i ? null : i)}
                className={`rounded-full border px-5 py-2.5 text-base transition-colors ${
                  idx === i ? "border-white bg-white text-[var(--m-deep)]" : "border-white/40 text-white hover:border-white"
                }`}
              >
                {p.label}
              </button>
            ))}
            <button type="button" onClick={surprise} className="flex items-center gap-2 rounded-full border border-dashed border-white/60 px-5 py-2.5 text-base text-white hover:border-white">
              <Shuffle className="h-4 w-4" /> Surprise me
            </button>
          </div>
        </div>

        <div className="bg-white p-7 text-[var(--m-ink)]">
          <p key={pick ? `${mode}-${pick.label}` : "idle"} className="m-return text-xl font-medium leading-snug" aria-live="polite">
            {pick ? `“${pick.quip}”` : "Pick one. We'll tell you what actually works, minus the marketing."}
          </p>

          {pick ? (
            <div key={`${mode}-${pick.label}-body`} className="m-return">
              <p className="mt-7 text-sm font-medium text-[var(--m-teal-dark)]">
                {mode === "active" ? `${pick.label} is good for` : mode === "category" ? `What to look for in a ${pick.label.toLowerCase()}` : `What actually works for ${pick.label.toLowerCase()}`}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {pick.works.map((w) =>
                  mode === "skin goal" ? (
                    <Link key={w} to={`/ingredients?q=${encodeURIComponent(w.toLowerCase())}`} className="rounded-full bg-[var(--m-teal-light)] px-3 py-1.5 text-sm text-[var(--m-deep)] hover:bg-[var(--m-teal)] hover:text-white">
                      {w}
                    </Link>
                  ) : (
                    <span key={w} className="rounded-full bg-[var(--m-teal-light)] px-3 py-1.5 text-sm text-[var(--m-deep)]">{w}</span>
                  ),
                )}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--m-muted)]">{pick.note}</p>
              <Link to={pick.to} className="mt-6 flex items-center justify-between bg-[var(--m-deep)] px-5 py-3.5 text-sm font-medium text-white hover:bg-[var(--m-teal-dark)]">
                {pick.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <p className="mt-7 text-sm leading-relaxed text-[var(--m-muted)]">
              Choose something on the left, or press Surprise me if you just want to learn something new.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default StartHere;
