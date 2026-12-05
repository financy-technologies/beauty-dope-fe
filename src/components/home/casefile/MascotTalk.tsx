import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import Mascot from "./Mascot";
import { QUIPS } from "./mascot.config";

const ROTATE_MS = 7000;

const MascotTalk = () => {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const next = () => setI((n) => (n + 1) % QUIPS.length);

  useEffect(() => {
    if (reduce || paused) return;
    const t = setInterval(next, ROTATE_MS);
    return () => clearInterval(t);
  }, [reduce, paused]);

  return (
    <section className="border-b-2 border-[var(--cf-ink)]">
      <div className="container grid items-center gap-12 px-4 py-16 md:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <h2 className="cf-display text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[0.92]">
            ingredient science.
            <span className="block">not brand loyalty.</span>
          </h2>
          <div className="mt-8 max-w-lg space-y-4 text-base leading-relaxed">
            <p>
              <strong>You name the suspect.</strong> Any luxury skincare or makeup product. We already know over 50,000 of them.
            </p>
            <p>
              <strong>We open up the formula.</strong> Actives, how much of each, and what sits around them, checked against thousands of cheaper products.
            </p>
            <p>
              <strong>Case closed, money saved.</strong> You get the closest matches ranked by how similar they really are, with community ratings and what you'd save.
            </p>
          </div>
          <Link to="/browse" className="cf-btn mt-8">
            Open the case files
          </Link>
        </div>

        <div
          className="relative mx-auto w-full max-w-md"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <button
            type="button"
            onClick={next}
            className="cf-bubble relative z-10 ml-auto block min-h-[6.5rem] w-full max-w-sm border-2 border-[var(--cf-ink)] bg-white px-5 py-4 text-left text-lg font-semibold leading-snug"
            aria-live="polite"
            aria-label={`${QUIPS[i]} Tap for another one.`}
          >
            {QUIPS[i]}
            <span className="mt-2 block text-xs font-bold text-[var(--cf-pink-text)]">tap for another one</span>
          </button>
          <div className="relative mt-3 flex justify-center">
            <button type="button" onClick={next} aria-label="Hear another one" className="block">
              <Mascot className="w-[16rem] sm:w-[19rem]" bindi jhumkas />
            </button>
            <span className="absolute bottom-10 left-0 grid h-16 w-16 rotate-[-8deg] place-items-center bg-[var(--cf-pink)] sm:left-4">
              <Heart className="h-8 w-8 fill-white text-white" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MascotTalk;
