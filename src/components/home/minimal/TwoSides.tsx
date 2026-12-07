import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { useFeaturedDupes } from "@/hooks/api/useDupes";
import { label, price, toPlaceholder, type Featured, type Priced } from "./shared";

// One frame, two sides: what the label says (myths) → tap → what's really inside (the method).

const CLAIMS = [
  { claim: "Chemical-free", tag: "Busted", body: "Everything in the jar is a chemical, water included. The phrase tells you nothing about safety or results.", tips: ["Ignore the buzzword", "Check the actual ingredient list", "Look for what's in it, not what's 'free'"] },
  { claim: "Hypoallergenic", tag: "Unregulated", body: "There's no legal test behind it. Any brand can print it on any product.", tips: ["Patch-test anyway", "Scan for fragrance and essential oils", "Trust the ingredient list over the badge"] },
  { claim: "Clinically proven", tag: "Ask questions", body: "Often a small study the brand paid for, where a few dozen people said their skin felt better.", tips: ["Proven what?", "On how many people?", "Who paid for it?"] },
  { claim: "Shrinks your pores", tag: "Misleading", body: "Pore size is mostly genetic. Products can only make pores look smaller by keeping them clear.", tips: ["Look for salicylic acid", "Niacinamide helps with oil", "Skip anything promising 'permanent'"] },
  { claim: "Pricier means it works better", tag: "Busted", body: "You're paying for packaging, fragrance and ad budgets. The same actives at the same strength work the same.", tips: ["Compare the actives, not the price", "Check the concentration", "Let the dupe do the job"] },
];

const STEPS = [
  ["Name the suspect", "Type any luxury skincare or makeup product. We know more than 50,000 of them."],
  ["We dissect the formula", "Ingredient lists, active concentrations and how the formula is built, compared across thousands of affordable alternatives."],
  ["Case closed. Money saved.", "Ranked dupes with similarity scores, community ratings and real savings. No guesswork."],
];

function LabelSide({ onReveal }: { onReveal: () => void }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="grid gap-10 md:grid-cols-[0.85fr_1.15fr]">
      <div className="md:sticky md:top-24 md:self-start">
        <h2 className="text-[clamp(2.4rem,4.6vw,3.8rem)] font-medium leading-[1] tracking-[-0.04em]">
          The label says…
          <span className="block text-[var(--m-terra-dark)]">busted.</span>
        </h2>
        <p className="mt-5 max-w-sm text-base leading-relaxed text-[var(--m-muted)]">
          Beauty marketing runs on words that sound scientific and mean very little. Here's what five of the favourites actually tell you.
        </p>
        <div className="mt-10 max-w-sm border-t border-[var(--m-line)] pt-6">
          <p className="text-xl font-medium leading-snug">
            Every jar has two stories.
            <span className="block text-[var(--m-teal)]">You just read theirs.</span>
          </p>
          <button
            type="button"
            onClick={onReveal}
            className="group mt-5 flex w-full items-center justify-between rounded-full bg-[var(--m-deep)] py-2 pl-5 pr-2 text-sm font-medium text-white hover:bg-[var(--m-teal-dark)]"
          >
            Show me what's really inside
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[var(--m-deep)] transition-transform group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>
          <Link to="/ingredient-analyzer" className="mt-4 inline-block border-b border-[var(--m-ink)] pb-0.5 text-sm hover:border-[var(--m-teal)] hover:text-[var(--m-teal)]">
            or fact-check an ingredient list yourself
          </Link>
        </div>
      </div>

      <ul className="border-t border-[var(--m-line)]">
        {CLAIMS.map((c, i) => {
          const isOpen = open === i;
          return (
            <li key={c.claim} className="border-b border-[var(--m-line)]">
              <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="flex w-full items-center gap-4 py-5 text-left">
                <span className="min-w-0 flex-1 text-[clamp(1.25rem,2.2vw,1.6rem)] font-medium tracking-[-0.02em]">“{c.claim}”</span>
                <span className="hidden rounded-none border border-[var(--m-terra)] px-3 py-1 text-xs font-medium text-[var(--m-terra-dark)] sm:inline">{c.tag}</span>
                {isOpen ? <Minus className="h-5 w-5 shrink-0" /> : <Plus className="h-5 w-5 shrink-0" />}
              </button>
              {isOpen && (
                <div className="pb-6 pr-8">
                  <p className="text-base leading-relaxed text-[var(--m-muted)]">{c.body}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {c.tips.map((t) => (
                      <li key={t} className="rounded-none bg-[var(--m-teal-light)] px-3 py-1.5 text-sm text-[var(--m-deep)]">{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A real match from this week's picks, so the method is shown, not just described. */
function ExampleMatch() {
  const { data } = useFeaturedDupes(1);
  const d = data?.[0] as Featured | undefined;
  if (!d) return null;
  const o = d.original as typeof d.original & Priced;
  const du = d.dupe as typeof d.dupe & Priced;
  const actives = (d.sharedActives ?? []).slice(0, 4).map((a) => a.replace(/-/g, " "));

  return (
    <Link to={`/dupe/${d.id}`} className="block bg-[var(--m-mist)] p-6 hover:bg-[var(--m-teal-light)] md:p-8">
      <p className="text-sm text-[var(--m-muted)]">For example</p>
      <div className="mt-4 grid grid-cols-2 gap-4">
        {[{ p: o, tag: "The original" }, { p: du, tag: "The match" }].map(({ p, tag }) => (
          <figure key={tag} className="bg-white p-4">
            <img src={p.image || "/placeholder.svg"} onError={toPlaceholder} alt={label(p.brand, p.name)} className="mx-auto aspect-square w-full object-contain" />
            <figcaption className="mt-3 text-sm">
              <span className="block text-[var(--m-muted)]">{tag}</span>
              <span className="line-clamp-2 font-medium">{label(p.brand, p.name)}</span>
              <span className={`mt-1 block ${p === o ? "text-[var(--m-muted)] line-through" : "font-medium"}`}>{price(p)}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-5 text-sm font-medium text-[var(--m-teal-dark)]">{d.similarityScore}% ingredient match{d.savingsPercent > 0 && <span className="text-[var(--m-terra-dark)]"> · save {d.savingsPercent}%</span>}</p>
      {actives.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {actives.map((a) => (
            <span key={a} className="rounded-none bg-white px-3 py-1.5 text-sm capitalize text-[var(--m-deep)]">{a}</span>
          ))}
        </div>
      )}
    </Link>
  );
}

function InsideSide({ onBack }: { onBack: () => void }) {
  return (
    <div className="grid items-center gap-12 md:grid-cols-2">
      <div>
        <button type="button" onClick={onBack} className="mb-6 text-sm font-medium text-[var(--m-muted)] hover:text-[var(--m-teal)]">
          ← back to their version
        </button>
        <h2 className="text-[clamp(2.4rem,4.6vw,3.8rem)] font-medium leading-[1] tracking-[-0.04em]">
          Ingredient science.
          <span className="block text-[var(--m-teal)]">Not brand loyalty.</span>
        </h2>
        <ol className="mt-10 border-t border-[var(--m-line)]">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2.5rem_1fr] border-b border-[var(--m-line)] py-5">
              <span className="text-sm font-medium text-[var(--m-teal)]">0{i + 1}</span>
              <span>
                <span className="block text-lg font-medium">{t}</span>
                <span className="mt-1 block max-w-md text-sm leading-relaxed text-[var(--m-muted)]">{d}</span>
              </span>
            </li>
          ))}
        </ol>
        <Link to="/browse" className="mt-8 inline-block bg-[var(--m-deep)] px-5 py-3 text-sm font-medium text-white hover:bg-[var(--m-teal-dark)]">
          Open the case files
        </Link>
      </div>
      <ExampleMatch />
    </div>
  );
}

type Side = "label" | "inside";

const TwoSides = () => {
  const [side, setSide] = useState<Side>("label");
  const [touched, setTouched] = useState(false);
  const ref = useRef<HTMLElement>(null);

  const go = (next: Side) => {
    if (next === side) return;
    setTouched(true);
    setSide(next);
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + top - 80, behavior: smooth ? "smooth" : "auto" });
    }
  };

  return (
    <section ref={ref} id="claims" className="mx-auto max-w-[1320px] px-4 pt-4 md:px-6">
      <div className="bg-white p-8 md:p-12">
        <div className="mb-12 flex justify-center">
          <div className="inline-flex rounded-full border border-[var(--m-ink)] p-1" role="tablist" aria-label="Two sides of the story">
            {([["label", "What the label says"], ["inside", "What's really inside"]] as const).map(([id, text]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={side === id}
                onClick={() => go(id)}
                className={`rounded-none px-4 py-2 text-sm font-medium transition-colors sm:px-6 ${side === id ? "bg-[var(--m-deep)] text-white" : "text-[var(--m-ink)] hover:text-[var(--m-teal)]"}`}
              >
                {text}
              </button>
            ))}
          </div>
        </div>

        <div key={side} role="tabpanel" className={touched ? (side === "inside" ? "m-reveal" : "m-return") : undefined}>
          {side === "label" ? <LabelSide onReveal={() => go("inside")} /> : <InsideSide onBack={() => go("label")} />}
        </div>
      </div>
    </section>
  );
};

export default TwoSides;
