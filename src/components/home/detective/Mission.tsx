import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// Mission (7 Dec 2026): what Skinevora is for, said plainly. Replaces "Our departments",
// which repeated the header's Skincare / Makeup / Haircare links.
const PRINCIPLES = [
  ["The formula comes first", "Every product is shown by what is inside it: the key actives, the first five ingredients and the price per ml."],
  ["Nobody pays to rank", "We take no brand sponsorships. Rankings come from ingredient matching, never from advertising."],
  ["Made for Indian buyers", "Prices in rupees, pack sizes compared fairly, and products you can actually buy here."],
];

const Mission = () => (
  <section id="mission" aria-labelledby="mission-title" className="sv-section mx-auto max-w-[88rem] scroll-mt-24 px-4 md:px-10">
    <div className="sv-rule grid gap-6 pt-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10">
      <p id="mission-title" className="dt-section-label">Our mission</p>
      <div>
        <p className="text-[clamp(1.6rem,3.2vw,2.6rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--dt-ink)]">
          Skincare is sold on packaging, promises and price. We think it should be judged on what’s inside.
          <span className="text-[#76766f]"> Skinevora reads the ingredient list so you can see what you’re paying for, and find the same formula for less.</span>
        </p>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-sm font-semibold">
          <Link to="/about" className="inline-flex items-center gap-2 underline decoration-[1.5px] underline-offset-4 hover:text-[var(--dt-cobalt)]">
            Read our story <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link to="/methodology" className="inline-flex items-center gap-2 underline decoration-[1.5px] underline-offset-4 hover:text-[var(--dt-cobalt)]">
            How we match products <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
    <ol className="sv-content grid gap-x-10 gap-y-8 md:grid-cols-3">
      {PRINCIPLES.map(([t, d], i) => (
        <li key={t} className="border-t border-[var(--dt-hair)] pt-5">
          <span className="block text-sm font-semibold text-[var(--dt-cobalt)]">0{i + 1}</span>
          <span className="dt-serif mt-2 block text-2xl leading-tight">{t}</span>
          <span className="mt-2 block max-w-sm text-sm leading-relaxed text-ink/80">{d}</span>
        </li>
      ))}
    </ol>
  </section>
);

export default Mission;
