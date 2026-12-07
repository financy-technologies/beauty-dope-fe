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
  'exact-match': 'Exact match',
  'close-dupe':  'Close dupe',
  'inspired-by': 'Inspired by',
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
      toast({ title: "Sign in required", description: "Sign in to save dupes." });
      return;
    }
    try {
      await toggleFavorite.mutateAsync({ dupeId: id, isFavorite });
    } catch {
      toast({ title: "Couldn’t update your saved dupes", description: "Please try again.", variant: "destructive" });
    }
  };

  const labelStyle = dupeLabel ? (LABEL_STYLES[dupeLabel] ?? 'bg-[var(--dt-dupe)] text-white') : 'bg-[var(--dt-dupe)] text-white';
  const labelText  = dupeLabel ? (LABEL_TEXT[dupeLabel] ?? dupeLabel) : `${similarityScore}% match`;

  const actives = sharedActives.map((a) => { const t = a.replace(/-/g, " "); return t.charAt(0).toUpperCase() + t.slice(1); });

  // Same card as the homepage "this week's dupes": white, no box, cobalt match line,
  // the dupe on white, badges, name + prices, then a black rule and label-over-value rows.
  return (
    <Link
      to={`/dupe/${id}`}
      className="group flex min-w-0 flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--dt-cobalt)]"
    >
      <span className="flex items-center justify-between gap-3">
        <span className="sv-match">{similarityScore}% ingredient match</span>
        <button
          type="button"
          onClick={handleFavoriteClick}
          disabled={toggleFavorite.isPending}
          aria-label={isFavorite ? "Remove from saved" : "Save this dupe"}
          aria-pressed={isFavorite}
          className="-mr-2 grid h-9 w-9 shrink-0 place-items-center transition-colors hover:bg-[var(--dt-band)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--dt-cobalt)] disabled:opacity-50"
        >
          <Heart aria-hidden="true" className={cn("h-4 w-4", isFavorite ? "fill-[var(--dt-dupe)] text-[var(--dt-dupe)]" : "text-ink/60")} />
        </button>
      </span>
      <span className="mt-1 flex h-48 items-center justify-center">
        <img src={dupe.image || "/placeholder.svg"} alt={dupe.name} loading="lazy" width={200} height={200} className="h-44 w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }} />
      </span>
      <span className="mt-3 flex flex-wrap gap-1.5">
        <span className={cn("px-1.5 py-0.5 text-xs font-semibold", labelStyle)}>{labelText}</span>
        <span className="bg-[var(--dt-dupe-soft)] px-1.5 py-0.5 text-xs font-semibold text-[var(--dt-dupe-deep)]">Save {savingsPercent}%</span>
      </span>
      <span className="mt-3 block text-xs font-medium capitalize text-ink/70">{category} · Dupe by {dupe.brand}</span>
      <span className="mt-0.5 line-clamp-2 text-base font-semibold leading-snug tracking-[-0.01em] group-hover:underline group-hover:underline-offset-4">{nameWithoutBrand(dupe.brand, dupe.name)}</span>
      <span className="mt-1 text-sm"><b className="font-semibold">{formatPrice(dupe)}</b> <s className="text-ink/60">{formatPrice(original)}</s></span>
      <dl className="sv-spec mt-4">
        {actives.length > 0 && <div><dt>Key ingredients</dt><dd>{actives.slice(0, 4).join(", ")}{actives.length > 4 ? ` +${actives.length - 4}` : ""}</dd></div>}
        <div><dt>Same formula as</dt><dd className="line-clamp-2">{original.brand} {nameWithoutBrand(original.brand, original.name)}</dd></div>
      </dl>
    </Link>
  );
};

export default DupeCard;
