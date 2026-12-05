import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useBlogPosts } from "@/hooks/api/useBlog";
import { formatPostDate, readingTimeLabel, sanityImageUrl, type BlogPostCard } from "@/lib/blog";
import { ScriptLabel } from "./Art";

// "The Skin Edit": the latest three blog posts, in the homepage's editorial style.
// Posts without a cover image (all three today use an emoji) get a licensed stand-in photo
// matched to the topic; once a post has its own cover in the CMS, that is used instead.
const STAND_INS: { match: RegExp; src: string; alt: string }[] = [
  { match: /niacinamide|serum|vitamin/i, src: "/home/edit-serum-drop.jpg", alt: "A drop of golden serum on a glass dropper" },
  { match: /retin|night|cream/i, src: "/home/cream-jar.jpg", alt: "A hand holding an open jar of white cream" },
  { match: /sensitive|routine|barrier/i, src: "/home/browse-skin.jpg", alt: "Cream being applied to a cheek" },
];
const POOL = STAND_INS.map(({ src, alt }) => ({ src, alt }));

function coverFor(post: BlogPostCard, i: number) {
  if (post.coverImage) return { src: sanityImageUrl(post.coverImage.url, 720), alt: post.coverImage.alt };
  const hit = STAND_INS.find((s) => s.match.test(`${post.slug} ${post.title}`));
  return hit ? { src: hit.src, alt: hit.alt } : POOL[i % POOL.length];
}

const SkinEdit = () => {
  const { data: posts, isLoading, isError } = useBlogPosts();
  const latest = [...(posts ?? [])]
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .slice(0, 3);

  if (isError || (!isLoading && latest.length === 0)) return null;

  return (
    <section id="skin-edit" aria-label="The Skin Edit" className="scroll-mt-24">
      <div className="sv-section mx-auto max-w-6xl px-4 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <ScriptLabel>The Skin Edit</ScriptLabel>
          <h2 className="sv-h2">read this before you buy.</h2>
          <p className="sv-intro">
            Ingredient guides and simple routines, written so you can read a label for yourself.
          </p>
        </div>
        <Link
          to="/blog"
          className="inline-flex min-h-12 items-center gap-3 rounded bg-[var(--dt-teal)] px-6 text-base font-semibold text-white transition-colors hover:bg-[var(--dt-teal-deep)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dt-ink)]"
        >
          Read the Skin Edit <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </Link>
      </div>

      <ul className="sv-content grid gap-x-6 gap-y-10 md:grid-cols-3">
        {isLoading
          ? [0, 1, 2].map((i) => (
              <li key={i} aria-hidden="true">
                <span className="block aspect-[4/3] animate-pulse rounded-2xl bg-[var(--dt-ink)]/[0.06] motion-reduce:animate-none" />
                <span className="mt-5 block h-6 w-3/4 rounded bg-[var(--dt-ink)]/[0.06]" />
                <span className="mt-3 block h-4 w-full rounded bg-[var(--dt-ink)]/[0.05]" />
              </li>
            ))
          : latest.map((post, i) => {
              const cover = coverFor(post, i);
              return (
                <li key={post.slug}>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--dt-ink)]"
                  >
                    <span className="block aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--dt-ink)]/[0.05]">
                      <img
                        src={cover.src}
                        alt={cover.alt}
                        width={720}
                        height={540}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </span>
                    {post.tag && (
                      <span className="mt-5 block font-['Playfair_Display',Georgia,serif] text-base italic text-[var(--dt-ink)]/70">{post.tag}</span>
                    )}
                    <span className="dt-serif mt-1 block text-2xl leading-tight decoration-1 underline-offset-4 group-hover:underline">{post.title}</span>
                    <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--dt-ink)]/75">{post.excerpt}</span>
                    <span className="mt-3 flex gap-4 text-xs text-[var(--dt-ink)]/70">
                      <span>{readingTimeLabel(post.readingTimeMinutes)}</span>
                      <span>{formatPostDate(post.publishedAt)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
      </ul>
      </div>
    </section>
  );
};

export default SkinEdit;
