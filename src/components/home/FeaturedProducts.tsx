import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Zap, Package } from "lucide-react";
import { useProducts } from "@/hooks/api/useProducts";
import { Skeleton } from "@/components/ui/skeleton";
import { staggerContainer, staggerChild } from "@/lib/animations";

function formatPrice(price: number, currency?: string, normalizedInr?: number): string {
  if (currency === 'USD') return `$${price.toLocaleString()}`;
  const inr = normalizedInr ?? price;
  return `₹${Math.round(inr).toLocaleString('en-IN')}`;
}

interface ProductCardProps {
  id: string;
  name: string;
  brand: string;
  price: number;
  imageUrl?: string;
  category: string;
  index: number;
}

function ProductCard({ id, name, brand, price, imageUrl, category }: ProductCardProps) {
  return (
    <motion.div variants={staggerChild}>
      <Link to={`/product/${id}`} className="px-box group flex h-full flex-col overflow-hidden">
        <div className="relative aspect-square overflow-hidden border-b-[3px] border-[hsl(var(--ink))] bg-white">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Package className="h-10 w-10 text-muted-foreground/40" />
            </div>
          )}
          <span className="absolute left-0 top-2 border-y-2 border-r-2 border-[hsl(var(--ink))] bg-[hsl(var(--pink))] px-2 font-pixel text-xs font-bold uppercase text-white">
            {category}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-1 p-3">
          <p className="px-label text-[9px] text-[hsl(var(--ink))]/55">{brand}</p>
          <p className="font-display text-sm font-bold leading-snug line-clamp-2 group-hover:text-[hsl(var(--pink-deep))]">{name}</p>
          <div className="mt-auto flex items-center justify-between pt-2">
            <span className="font-pixel text-lg font-bold text-[hsl(var(--pink-deep))]">{formatPrice(price)}</span>
            <span className="inline-flex items-center gap-1 border-2 border-[hsl(var(--ink))] px-1.5 font-mono-px text-[10px] font-bold">
              <Zap className="h-2.5 w-2.5" /> dupes
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

const FeaturedProducts = () => {
  const { data: products, isLoading, error } = useProducts({ limit: 8 });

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
          <p className="px-label text-[hsl(var(--pink-deep))]">explore products</p>
          <h2 className="mt-2 font-pixel text-4xl font-bold sm:text-5xl">Popular right now</h2>
          <p className="mx-auto mt-3 max-w-xl font-mono-px text-xs text-[hsl(var(--ink))]/70 sm:text-sm">
            Full ingredient analysis, SkinEvora scores and ingredient-matched dupes — all in one place.
          </p>
        </motion.div>

        <motion.div
          // remount once data arrives so the in-view stagger runs with the cards present
          key={isLoading ? "loading" : "ready"}
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4"
        >
          {isLoading ? (
            [...Array(8)].map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-square rounded-none" />
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))
          ) : error ? (
            <div className="col-span-full py-8 text-center">
              <p className="text-sm text-muted-foreground">Unable to load products. Please try again later.</p>
            </div>
          ) : (
            products?.map((product, index) => (
              <ProductCard
                key={product.id}
                index={index}
                id={product.id}
                name={product.name}
                brand={product.brand}
                price={product.price}
                imageUrl={(product as any).imageUrl}
                category={product.category}
              />
            ))
          )}
        </motion.div>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/browse?mode=products" className="px-btn px-6 py-2.5 text-base">
            View all products <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/ingredient-analyzer" className="px-chip px-5 py-2.5">
            <Zap className="h-4 w-4" />
            Analyse an ingredient list
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
