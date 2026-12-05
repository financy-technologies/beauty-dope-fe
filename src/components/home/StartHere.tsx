import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, scaleIn } from "@/lib/animations";
import { Heart, Sparkle, Tree } from "./PixelArt";

const SKIN_GOALS = [
  { label: "Acne", to: "/skin-guide?goal=acne" },
  { label: "Sensitive Skin", to: "/skin-guide?goal=sensitive-skin" },
  { label: "Dark Spots", to: "/skin-guide?goal=dark-spots" },
  { label: "Dry Skin", to: "/skin-guide?goal=dry-skin" },
  { label: "Oily Skin", to: "/skin-guide?goal=oily-skin" },
  { label: "Anti-aging", to: "/skin-guide?goal=anti-aging" },
];

const CATEGORIES = [
  { label: "Cleansers",    to: "/browse?subcategory=cleanser" },
  { label: "Moisturizers", to: "/browse?subcategory=moisturiser" },
  { label: "Sunscreens",   to: "/browse?subcategory=sunscreen" },
  { label: "Serums",       to: "/browse?subcategory=serum" },
  { label: "Foundations",  to: "/browse?subcategory=foundation" },
  { label: "Lipsticks",    to: "/browse?subcategory=lipstick" },
];

const ACTIVES = [
  { label: "Retinoids", to: "/ingredients?q=retinol" },
  { label: "Vitamin C", to: "/ingredients?q=vitamin c" },
  { label: "Niacinamide", to: "/ingredients?q=niacinamide" },
  { label: "Hyaluronic Acid", to: "/ingredients?q=hyaluronic acid" },
  { label: "AHA", to: "/ingredients?q=aha" },
  { label: "BHA", to: "/ingredients?q=bha" },
];

const SECTIONS = [
  { title: "By skin goal", items: SKIN_GOALS, Icon: () => <Heart className="w-5" /> },
  { title: "By category",  items: CATEGORIES, Icon: () => <Tree className="w-5" /> },
  { title: "By actives",   items: ACTIVES,    Icon: () => <Sparkle className="w-4" /> },
];

const StartHere = () => {
  return (
    <section className="relative py-10">
      <div className="container px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          <p className="px-label text-[hsl(var(--pink-deep))]">start here</p>
          <h2 className="mt-2 font-pixel text-4xl font-bold sm:text-5xl">Not sure what to search?</h2>
          <p className="mt-3 font-mono-px text-xs text-[hsl(var(--ink))]/70 sm:text-sm">
            Browse by skin goal, category, or ingredient active.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mx-auto mt-10 grid max-w-6xl gap-6 lg:grid-cols-3"
        >
          {SECTIONS.map(({ title, items, Icon }) => (
            <motion.div key={title} variants={scaleIn} className="px-box">
              <div className="flex items-center gap-2 border-b-[3px] border-[hsl(var(--ink))] bg-[hsl(var(--pink-pale))] px-4 py-2.5">
                <Icon />
                <h3 className="font-pixel text-xl font-bold">{title}</h3>
              </div>
              <div className="flex flex-wrap gap-2 p-4">
                {items.map((item) => (
                  <Link key={item.label} to={item.to} className="px-chip">
                    {item.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default StartHere;
