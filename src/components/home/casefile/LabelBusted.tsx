import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus } from "lucide-react";

const CLAIMS = [
  {
    claim: "Chemical-free",
    verdict: "Meaningless",
    truth: "Everything in the jar is a chemical, water included. The phrase tells you nothing about safety or results.",
    instead: "Skip the front of the box and read the ingredient list on the back.",
  },
  {
    claim: "Hypoallergenic",
    verdict: "No rule behind it",
    truth: "There is no legal test a product has to pass to print this. Brands decide for themselves.",
    instead: "If your skin reacts easily, look for fragrance and essential oils in the list. Those are the usual troublemakers.",
  },
  {
    claim: "Clinically proven",
    verdict: "Ask: proven what?",
    truth: "Often a small study the brand paid for, where a few dozen people said their skin felt nicer after four weeks.",
    instead: "Check what was measured, on how many people, and who ran it. No details usually means no story.",
  },
  {
    claim: "Shrinks your pores",
    verdict: "Half true",
    truth: "Pore size is mostly genetics. Clearing oil and gunk out of them makes them look smaller, and that's all a product can do.",
    instead: "Salicylic acid and niacinamide do this job at almost every price point.",
  },
  {
    claim: "Pricier means it works better",
    verdict: "Busted",
    truth: "A big chunk of the price pays for packaging, fragrance, ads and the store's cut. The active ingredient costs the same for everyone.",
    instead: "Same active at the same strength usually works the same. That's the whole idea behind a dupe.",
  },
];

const LabelBusted = () => {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="border-b-2 border-[var(--cf-ink)]">
      <div className="container grid gap-10 px-4 py-16 md:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:py-24">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="cf-display text-[clamp(2.6rem,6vw,4.8rem)] leading-[0.9]">
            the label says…
            <span className="block text-[var(--cf-pink)]">busted.</span>
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed">
            Beauty marketing runs on words that sound scientific and mean very little. Here's what five of the favourites actually tell you.
          </p>
          <Link to="/ingredient-analyzer" className="cf-btn mt-8">
            Fact-check an ingredient list
          </Link>
        </div>

        <ul className="border-t-2 border-[var(--cf-ink)]">
          {CLAIMS.map((c, i) => {
            const open = openIdx === i;
            return (
              <li key={c.claim} className="border-b-2 border-[var(--cf-ink)]">
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? -1 : i)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-4 py-5 text-left"
                >
                  <span className="cf-display min-w-0 flex-1 text-[clamp(1.35rem,2.6vw,2rem)] leading-tight">“{c.claim}”</span>
                  <span className="hidden shrink-0 border-2 border-[var(--cf-pink)] px-2 py-0.5 text-xs font-bold text-[var(--cf-pink-text)] sm:inline">
                    {c.verdict}
                  </span>
                  {open ? <Minus className="h-5 w-5 shrink-0" /> : <Plus className="h-5 w-5 shrink-0" />}
                </button>
                {open && (
                  <div className="pb-6 pr-10">
                    <p className="mb-2 text-xs font-bold text-[var(--cf-pink-text)] sm:hidden">{c.verdict}</p>
                    <p className="text-base leading-relaxed">{c.truth}</p>
                    <p className="mt-3 bg-[var(--cf-pink)] px-4 py-3 text-sm font-semibold leading-relaxed text-white">{c.instead}</p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default LabelBusted;
