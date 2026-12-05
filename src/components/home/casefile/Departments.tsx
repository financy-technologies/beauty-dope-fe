import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useCategories } from "@/hooks/api/useCategories";

// Homepage photography per department. Falls back to the API image for any
// department not listed here. Photos: Unsplash License (see public/home/CREDITS.md).
const PHOTOS: Record<string, { src: string; alt: string }> = {
  hair:   { src: "/home/browse-hair.jpg",   alt: "Woman with long, glossy black hair" },
  makeup: { src: "/home/browse-makeup.jpg", alt: "Woman in a saree wearing bold red lipstick and kohl" },
  skin:   { src: "/home/browse-skin.jpg",   alt: "Close-up of moisturiser being applied to a cheek" },
};

type Dept = { id: string; name: string; slug: string; subcategories: string[]; image_url?: string | null };

const FALLBACK: Dept[] = [
  { id: "hair", name: "hair", slug: "hair", subcategories: ["conditioner", "hair oil", "hair serum"] },
  { id: "makeup", name: "makeup", slug: "makeup", subcategories: ["blush", "concealer", "eyeliner"] },
  { id: "skin", name: "skin", slug: "skin", subcategories: ["anti-ageing", "cleanser", "moisturiser"] },
];

const Departments = () => {
  const { data } = useCategories();
  const cats: Dept[] = data && data.length > 0 ? data : FALLBACK;

  return (
    <section className="border-b-2 border-[var(--cf-ink)]">
      <div className="container px-4 py-16 md:px-6 lg:py-24">
        <h2 className="cf-display text-[clamp(2.4rem,5.4vw,4.4rem)] leading-none">our departments</h2>

        <div className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {cats.map((c, i) => {
            const photo = PHOTOS[c.slug] ?? (c.image_url ? { src: c.image_url, alt: c.name } : null);
            const subs = c.subcategories ?? [];
            return (
              <Link key={c.id} to={`/browse?category=${c.slug}`} className={`group block ${i === 1 ? "sm:mt-12" : ""}`}>
                <div className="aspect-[4/3] overflow-hidden sm:aspect-[4/5] border-2 border-[var(--cf-ink)] bg-[var(--cf-pink-tint)]">
                  {photo && <img src={photo.src} alt={photo.alt} loading="lazy" className="h-full w-full object-cover" />}
                </div>
                <div className="mt-4 flex items-end justify-between gap-4">
                  <h3 className="cf-display text-4xl lowercase leading-none group-hover:text-[var(--cf-pink-text)]">{c.name}</h3>
                  <ArrowRight className="mb-1 h-6 w-6 shrink-0 transition-transform group-hover:translate-x-1" />
                </div>
                {subs.length > 0 && (
                  <p className="mt-2 text-sm text-[var(--cf-ink-soft)]">
                    {subs.slice(0, 3).join(", ").replace(/-/g, " ")}
                    {subs.length > 3 && ` and ${subs.length - 3} more`}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Departments;
