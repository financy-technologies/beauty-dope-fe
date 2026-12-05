import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import DupeCard from "@/components/cards/DupeCard";
import { useFeaturedDupes } from "@/hooks/api/useDupes";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { staggerContainer, staggerChild } from "@/lib/animations";
import { Ghost, Heart, Sparkle } from "./PixelArt";

const FeaturedDupes = () => {
  const { data: featuredDupes, isLoading, error } = useFeaturedDupes(4);

  return (
    <section className="py-10">
      <div className="container px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-10 flex flex-col items-center text-center"
        >
          <div className="flex items-end gap-2" aria-hidden="true">
            <Heart className="mb-6 w-5" />
            <div className="px-bob"><Ghost className="w-14" /></div>
            <div className="px-bob [animation-delay:0.4s]"><Ghost className="w-9" /></div>
            <Sparkle className="mb-8 w-4" />
          </div>
          <p className="px-label mt-3 text-[hsl(var(--pink-deep))]">editor's picks</p>
          <h2 className="mt-2 font-pixel text-4xl font-bold sm:text-5xl">Featured dupes</h2>
          <p className="mx-auto mt-3 max-w-xl font-mono-px text-xs text-[hsl(var(--ink))]/70 sm:text-sm">
            Our most popular dupe discoveries this week, verified by ingredient analysis and community reviews
          </p>
          <Link to="/browse" className="mt-4 inline-flex items-center gap-1.5 font-mono-px text-sm font-bold text-[hsl(var(--pink-deep))] hover:underline">
            View all dupes <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>

        <motion.div
          // remount once data arrives so the in-view stagger runs with the cards present
          key={isLoading ? "loading" : "ready"}
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-square rounded-none" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))
          ) : error ? (
            <div className="col-span-full py-8 text-center">
              <p className="text-muted-foreground">Unable to load featured dupes. Please try again later.</p>
            </div>
          ) : (
            featuredDupes?.map((dupe) => (
              <motion.div
                key={dupe.id}
                variants={staggerChild}
                className="px-box px-box-hover overflow-hidden [&>a]:rounded-none [&>a]:shadow-none [&>a:hover]:translate-y-0"
              >
                <DupeCard
                  id={dupe.id}
                  original={dupe.original}
                  dupe={dupe.dupe}
                  similarityScore={dupe.similarityScore}
                  category={dupe.category}
                  savingsPercent={dupe.savingsPercent}
                  dupeLabel={(dupe as any).dupeLabel}
                  sharedActives={(dupe as any).sharedActives ?? []}
                />
              </motion.div>
            ))
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedDupes;
