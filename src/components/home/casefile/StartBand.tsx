import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const GROUPS = {
  "by skin goal": [
    { label: "Acne", to: "/skin-guide?goal=acne" },
    { label: "Sensitive skin", to: "/skin-guide?goal=sensitive-skin" },
    { label: "Dark spots", to: "/skin-guide?goal=dark-spots" },
    { label: "Dry skin", to: "/skin-guide?goal=dry-skin" },
    { label: "Oily skin", to: "/skin-guide?goal=oily-skin" },
    { label: "Anti-ageing", to: "/skin-guide?goal=anti-aging" },
  ],
  "by category": [
    { label: "Cleansers", to: "/browse?subcategory=cleanser" },
    { label: "Moisturisers", to: "/browse?subcategory=moisturiser" },
    { label: "Sunscreens", to: "/browse?subcategory=sunscreen" },
    { label: "Serums", to: "/browse?subcategory=serum" },
    { label: "Foundations", to: "/browse?subcategory=foundation" },
    { label: "Lipsticks", to: "/browse?subcategory=lipstick" },
  ],
  "by actives": [
    { label: "Retinoids", to: "/ingredients?q=retinol" },
    { label: "Vitamin C", to: "/ingredients?q=vitamin c" },
    { label: "Niacinamide", to: "/ingredients?q=niacinamide" },
    { label: "Hyaluronic acid", to: "/ingredients?q=hyaluronic acid" },
    { label: "AHA", to: "/ingredients?q=aha" },
    { label: "BHA", to: "/ingredients?q=bha" },
  ],
} as const;

type Group = keyof typeof GROUPS;

const TOOLS = [
  { label: "take the skin quiz", to: "/quiz" },
  { label: "decode an ingredient list", to: "/ingredient-analyzer" },
  { label: "build a routine", to: "/routine-builder" },
  { label: "compare two products", to: "/compare" },
];

const StartBand = () => {
  const [group, setGroup] = useState<Group>("by skin goal");

  return (
    <section className="bg-[var(--cf-pink)] text-white">
      <div className="container px-4 py-16 md:px-6 lg:py-20">
        <p className="text-base font-semibold">Not sure what to search? Start here.</p>

        <div className="mt-4 flex flex-wrap items-baseline gap-x-8 gap-y-2" role="tablist">
          {(Object.keys(GROUPS) as Group[]).map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={group === g}
              onClick={() => setGroup(g)}
              className={`cf-display text-[clamp(1.9rem,5vw,3.6rem)] leading-none transition-colors ${
                group === g ? "text-white" : "text-white/45 hover:text-white/80"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3" role="tabpanel">
          {GROUPS[group].map((item) => (
            <li key={item.label} className="border-t-2 border-white/70">
              <Link to={item.to} className="group flex items-center justify-between py-5 text-xl font-semibold transition-[padding] hover:bg-white hover:px-4 hover:text-[var(--cf-pink-text)]">
                {item.label}
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-base leading-8">
          <span className="mr-2 font-semibold">Or just</span>
          {TOOLS.map((t, i) => (
            <span key={t.to}>
              <Link to={t.to} className="font-bold underline decoration-2 underline-offset-4 hover:text-[var(--cf-ink)]">
                {t.label}
              </Link>
              {i < TOOLS.length - 2 ? ", " : i === TOOLS.length - 2 ? " or " : "."}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
};

export default StartBand;
