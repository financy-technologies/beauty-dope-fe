import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useFavorites, useToggleFavorite } from "@/hooks/api/useFavorites";
import { useAuth } from "@/hooks/auth/useAuth";
import { useToast } from "@/hooks/use-toast";
import { nameWithoutBrand } from "@/components/home/detective/format";

interface Product {
  name: string;
  brand: string;
  price: number;
  normalizedPriceInr?: number;
  currency?: string;
  image: string;
}

interface DupeCardProps {
  id: string;
  original: Product;
  dupe: Product;
  similarityScore: number;
  category: string;
  savingsPercent: number;
  dupeLabel?: string | null;
  sharedActives?: string[];
}

function formatPrice(product: Product): string {
  if (product.currency === 'USD') return `$${product.price.toLocaleString()}`;
  const inr = product.normalizedPriceInr ?? product.price;
  return `₹${Math.round(inr).toLocaleString('en-IN')}`;
}

const LABEL_STYLES: Record<string, string> = {
  'exact-match': 'bg-[var(--dt-dupe)] text-white',
  'close-dupe':  'bg-[var(--dt-dupe-soft)] text-[var(--dt-dupe-deep)]',
  'inspired-by': 'bg-[var(--dt-dupe-soft)] text-[var(--dt-dupe-deep)]',
};

const LABEL_TEXT: Record<string, string> = {
  'exact-match': 'Exact Match',
  'close-dupe':  'Close Dupe',
  'inspired-by': 'Inspired By',
};

const DupeCard = ({
  id,
  original,
  dupe,
  similarityScore,
  category,
  savingsPercent,
  dupeLabel,
  sharedActives = [],
}: DupeCardProps) => {
  const { user } = useAuth();
  const { data: favorites } = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const { toast } = useToast();

  const isFavorite = favorites?.includes(id) ?? false;

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to save favorites" });
      return;
    }
    try {
      await toggleFavorite.mutateAsync({ dupeId: id, isFavorite });
    } catch {
      toast({ title: "Error", description: "Could not update favorite", variant: "destructive" });
    }
  };

  const labelStyle = dupeLabel ? (LABEL_STYLES[dupeLabel] ?? 'bg-[var(--dt-dupe)] text-white') : 'bg-[var(--dt-dupe)] text-white';
  const labelText  = dupeLabel ? (LABEL_TEXT[dupeLabel] ?? dupeLabel) : `${similarityScore}% Match`;

  // Same design as the homepage "this week's dupes" cards: soft white panel with both products,
  // rose badges (solid label + soft saving), then "Original by / Dupe by" rows with prices.
  return (
    <Link
      to={`/dupe/${id}`}
      className="group block min-w-0 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--dt-ink)]"
    >
      <span className="relative block rounded-2xl bg-white/60 p-3 transition-shadow group-hover:shadow-[0_24px_40px_-28px_rgba(18,16,22,.45)]">
        <span className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1">
          <span className={cn("rounded-full px-2 py-0.5 text-sm font-semibold", labelStyle)}>{labelText}</span>
          <span className="rounded-full bg-[var(--dt-dupe-soft)] px-2 py-0.5 text-sm font-semibold text-[var(--dt-dupe-deep)]">Save {savingsPercent}%</span>
        </span>
        <button
          type="button"
          onClick={handleFavoriteClick}
          disabled={toggleFavorite.isPending}
          aria-label={isFavorite ? "Remove from saved" : "Save this dupe"}
          aria-pressed={isFavorite}
          className="absolute right-2 top-2 z-10 grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--dt-ink)] disabled:opacity-50"
        >
          <Heart aria-hidden="true" className={cn("h-4 w-4", isFavorite ? "fill-[var(--dt-dupe)] text-[var(--dt-dupe)]" : "text-[var(--dt-ink)]/70")} />
        </button>
        <span className="grid aspect-[4/3] grid-cols-2 gap-1 pt-6">
          <img src={original.image || "/placeholder.svg"} alt={original.name} loading="lazy" width={200} height={150} className="h-full w-full object-contain mix-blend-multiply" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }} />
          <img src={dupe.image || "/placeholder.svg"} alt={dupe.name} loading="lazy" width={200} height={150} className="h-full w-full object-contain mix-blend-multiply" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }} />
        </span>
        <span className="mt-2 block text-xs font-medium capitalize text-[var(--dt-ink)]/70">{category}</span>
      </span>
      <span className="mt-4 flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-xs font-medium text-[var(--dt-ink)]/70">Original by {original.brand}</span>
          <span className="mt-0.5 line-clamp-2 text-sm leading-snug text-[var(--dt-ink)]/85">{nameWithoutBrand(original.brand, original.name)}</span>
        </span>
        <span className="shrink-0 text-sm text-[var(--dt-ink)]/70 line-through">{formatPrice(original)}</span>
      </span>
      <span className="mt-3 flex items-start justify-between gap-3 border-t border-[var(--dt-ink)]/10 pt-3">
        <span className="min-w-0">
          <span className="block text-xs font-medium text-[var(--dt-ink)]/70">Dupe by {dupe.brand}</span>
          <span className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug">{nameWithoutBrand(dupe.brand, dupe.name)}</span>
        </span>
        <span className="shrink-0 text-base font-bold">{formatPrice(dupe)}</span>
      </span>
      {sharedActives.length > 0 && (
        <span className="mt-3 flex flex-wrap gap-1.5">
          {sharedActives.slice(0, 3).map((act) => (
            <span key={act} className="rounded-full border border-[var(--dt-ink)]/15 px-2 py-0.5 text-xs capitalize text-[var(--dt-ink)]/80">{act.replace(/-/g, " ")}</span>
          ))}
          {sharedActives.length > 3 && <span className="px-1 py-0.5 text-xs text-[var(--dt-ink)]/70">+{sharedActives.length - 3}</span>}
        </span>
      )}
    </Link>
  );
};

export default DupeCard;
