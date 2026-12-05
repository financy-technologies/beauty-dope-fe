import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Lightbulb, Sparkles } from "lucide-react";
import { MODES, type Mode } from "./picks-data";

// "Not sure what to search?" — tap what's bugging you, she reacts, you get the
// ingredients that actually work plus a one-tap route to dupes.



const StartHere = () => {
  const reduce = useReducedMotion();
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
    <section className="border-b border-[var(--dt-ink)]/10 py-16 text-[var(--dt-ink)] md:py-20">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 md:px-8 lg:grid-cols-[1.1fr_0.9fr]">
        {/* left: the picker */}
        <div>
          <p className="dt-eyebrow">Not sure what to search? Start here.</p>
          <h2 className="dt-serif mt-4 text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.02]">
            {MODES[mode].ask}
          </h2>

          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Browse by">
            {(Object.keys(MODES) as Mode[]).map((m) => {
              const on = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => { setMode(m); setIdx(null); }}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)] ${on ? "border-[var(--dt-ink)] bg-[var(--dt-ink)] text-white" : "border-[var(--dt-ink)]/25 hover:border-[var(--dt-ink)]"}`}
                >
                  by {m}
                  {on && <ArrowRight aria-hidden="true" className="h-4 w-4" />}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {picks.map((p, i) => {
              const on = idx === i;
              return (
                <button
                  key={`${mode}-${p.label}`}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setIdx(on ? null : i)}
                  className={`min-h-12 rounded-full border px-5 text-base transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)] ${on ? "border-[var(--dt-ink)] bg-[var(--dt-ink)] text-white" : "border-[var(--dt-ink)]/30 hover:border-[var(--dt-ink)]"}`}
                >
                  {p.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={surprise}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--dt-ink)]/30 px-5 text-base transition-colors hover:border-[var(--dt-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]"
            >
              <Sparkles aria-hidden="true" className="h-4 w-4" /> Surprise me
            </button>
          </div>
        </div>

        {/* right: the answer box (white, not grey) */}
        <div className="rounded-3xl border border-[var(--dt-ink)]/10 bg-white p-6 shadow-[0_18px_40px_-30px_rgba(18,16,22,.35)] md:p-7">
          <div className="flex items-start gap-4">
            <img
              src="/home/startbox-dropper.jpg"
              alt=""
              width={64}
              height={64}
              loading="lazy"
              className="h-16 w-16 shrink-0 rounded-full object-cover ring-1 ring-[var(--dt-ink)]/10"
            />
            <AnimatePresence mode="wait">
              <motion.p
                key={pick ? `${mode}-${pick.label}` : `idle-${mode}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-1 rounded-2xl rounded-tl-none border border-[var(--dt-ink)]/10 bg-white px-4 py-3 text-base leading-snug shadow-[0_8px_20px_-14px_rgba(18,16,22,.35)]"
                aria-live="polite"
              >
                {pick ? pick.quip : "Tap one. I’ll tell you what actually works, minus the marketing."} <span aria-hidden="true">✦</span>
              </motion.p>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            {pick ? (
              <motion.div
                key={`${mode}-${pick.label}-body`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 border-t border-[var(--dt-ink)]/10 pt-5"
              >
                <p className="dt-eyebrow">
                  {mode === "active" ? `${pick.label} is good for` : mode === "category" ? `What to look for in a ${pick.label.toLowerCase()}` : `What actually works for ${pick.label.toLowerCase()}`}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {pick.works.map((w) =>
                    mode === "skin goal" ? (
                      <Link key={w} to={`/ingredients?q=${encodeURIComponent(w.toLowerCase())}`} className="inline-flex min-h-11 items-center rounded-full bg-[var(--dt-ink)] px-4 text-sm font-semibold text-white hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]">
                        {w}
                      </Link>
                    ) : (
                      <span key={w} className="inline-flex min-h-11 items-center rounded-full bg-[var(--dt-ink)] px-4 text-sm font-semibold text-white">{w}</span>
                    ),
                  )}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--dt-ink)]/75">{pick.note}</p>
                <Link to={pick.to} className="mt-6 flex min-h-12 items-center justify-between rounded-full bg-[var(--dt-ink)] px-6 text-base font-semibold text-white hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]">
                  {pick.cta} <ArrowRight aria-hidden="true" className="h-5 w-5" />
                </Link>
              </motion.div>
            ) : (
              <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 flex items-start gap-3 border-t border-[var(--dt-ink)]/10 pt-5 text-sm leading-relaxed text-[var(--dt-ink)]/70">
                <Lightbulb aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Pick something on the left, or hit Surprise me if you just want to learn something.</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default StartHere;
