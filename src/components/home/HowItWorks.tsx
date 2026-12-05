import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Search, FlaskConical, BadgeCheck } from "lucide-react";
import { staggerContainer, staggerChild } from "@/lib/animations";
import { Ghost, Heart, Sparkle, Bubble } from "./PixelArt";

const STEPS = [
  {
    icon: Search,
    title: "Search any product",
    description: "Type any luxury skincare or makeup product — foundation, serum, moisturiser, lipstick. We know 50,000+ products.",
  },
  {
    icon: FlaskConical,
    title: "We analyse ingredients",
    description: "Our engine compares ingredient lists, active concentrations and formulation similarities across thousands of alternatives.",
  },
  {
    icon: BadgeCheck,
    title: "Save without compromise",
    description: "Get ranked dupes with similarity scores, community ratings and real savings — so you know exactly what you're buying.",
  },
];

const STATS = [
  { value: "50K+", label: "products" },
  { value: "2.5K+", label: "verified dupes" },
  { value: "94%", label: "avg. match" },
  { value: "₹0", label: "forever free" },
];

const HowItWorks = () => (
  <section className="relative py-10">
    <div className="container px-4 md:px-6">
      {/* Header with Dupey */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center text-center"
      >
        <div className="relative" aria-hidden="true">
          <div className="px-bob"><Ghost className="w-16" /></div>
          <Bubble className="absolute -right-10 -top-3 w-9" />
        </div>
        <p className="px-label mt-3 text-[hsl(var(--pink-deep))]">how it works</p>
        <h2 className="mt-2 font-pixel text-4xl font-bold sm:text-5xl">Ingredient science,<br className="sm:hidden" /> not brand loyalty</h2>
        <p className="mt-3 max-w-lg font-mono-px text-xs text-[hsl(var(--ink))]/70 sm:text-sm">
          Every recommendation is backed by real ingredient data — not just price or popularity.
        </p>
      </motion.div>

      {/* Steps */}
      <motion.ol
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-3"
      >
        {STEPS.map((step, i) => (
          <motion.li key={step.title} variants={staggerChild} className="px-box px-box-hover relative p-5">
            <span className="absolute -top-4 left-4 border-[3px] border-[hsl(var(--ink))] bg-[hsl(var(--pink))] px-2 font-pixel text-sm font-bold text-white">
              step {i + 1}
            </span>
            <span className="mt-2 grid h-11 w-11 place-items-center border-2 border-[hsl(var(--ink))] bg-[hsl(var(--pink-pale))]">
              <step.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-3 font-pixel text-xl font-bold">{step.title}</h3>
            <p className="mt-1.5 font-mono-px text-xs leading-relaxed text-[hsl(var(--ink))]/70">{step.description}</p>
          </motion.li>
        ))}
      </motion.ol>

      {/* Stats */}
      <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
        {STATS.map((s, i) => (
          <div key={s.label} className="border-[3px] border-[hsl(var(--ink))] bg-[hsl(var(--pink-pale))] p-3 text-center">
            <p className="flex items-center justify-center gap-1.5 font-pixel text-2xl font-bold text-[hsl(var(--pink-deep))]">
              {i === 3 ? <Heart className="w-4" /> : <Sparkle className="w-3" />}
              {s.value}
            </p>
            <p className="px-label mt-0.5 text-[10px] text-[hsl(var(--ink))]/60">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <Link to="/browse" className="px-btn px-6 py-2.5 text-base">
          Start exploring dupes <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </section>
);

export default HowItWorks;
