import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useCategories } from "@/hooks/api/useCategories";
import { Skeleton } from "@/components/ui/skeleton";
import { staggerContainer, staggerChild } from "@/lib/animations";
import { Sparkle } from "./PixelArt";

const CategoryNav = () => {
  const { data: categories, isLoading, error } = useCategories();

  return (
    <section className="py-10">
      <div className="container px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-10 text-center"
        >
          <p className="px-label text-[hsl(var(--pink-deep))]">shop the shelf</p>
          <h2 className="mt-2 font-pixel text-4xl font-bold sm:text-5xl">Browse by category</h2>
          <p className="mt-3 font-mono-px text-xs text-[hsl(var(--ink))]/70 sm:text-sm">
            Explore dupes across all your favorite beauty categories
          </p>
        </motion.div>

        <motion.div
          // remount once data arrives so the in-view stagger runs with the cards present
          key={isLoading ? "loading" : "ready"}
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3"
        >
          {isLoading ? (
            [...Array(3)].map((_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-none" />)
          ) : error ? (
            <div className="col-span-full py-8 text-center">
              <p className="text-muted-foreground">Unable to load categories.</p>
            </div>
          ) : (
            categories?.map((category) => (
              <motion.div key={category.id} variants={staggerChild}>
                <Link to={`/browse?category=${category.slug}`} className="px-box group flex flex-col overflow-hidden">
                  <div className="relative aspect-[5/4] overflow-hidden border-b-[3px] border-[hsl(var(--ink))]">
                    <img
                      src={category.image_url || ""}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <Sparkle className="absolute right-3 top-3 w-5 opacity-0 transition-opacity group-hover:opacity-100" color="#ffffff" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-pixel text-2xl font-bold capitalize">{category.name}</h3>
                      <ArrowRight className="h-5 w-5 text-[hsl(var(--pink-deep))] transition-transform group-hover:translate-x-1" />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {category.subcategories.slice(0, 3).map((sub) => (
                        <span key={sub} className="border-2 border-[hsl(var(--ink))] bg-[hsl(var(--pink-pale))] px-2 font-mono-px text-[10px] font-bold">
                          {sub}
                        </span>
                      ))}
                      {category.subcategories.length > 3 && (
                        <span className="border-2 border-[hsl(var(--ink))] bg-[hsl(var(--pink))] px-2 font-mono-px text-[10px] font-bold text-white">
                          +{category.subcategories.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default CategoryNav;
