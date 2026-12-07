import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useBlogPosts } from "@/hooks/api/useBlog";
import { formatPostDate, readingTimeLabel } from "@/lib/blog";
import { SectionHead } from "./SectionHead";

// "The Skin Edit": the latest three blog posts as an index of articles (7 Dec 2026).
// No stock photos: the brief is "no aesthetic pictures", so each post is its title and its point.
const SkinEdit = () => {
  const { data: posts, isLoading, isError } = useBlogPosts();
  const latest = [...(posts ?? [])]
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .slice(0, 3);

  if (isError || (!isLoading && latest.length === 0)) return null;

  return (
    <section id="skin-edit" aria-labelledby="skin-edit-title" className="sv-section mx-auto max-w-[88rem] scroll-mt-24 px-4 md:px-10">
      <SectionHead
        label="The Skin Edit"
        id="skin-edit-title"
        title="Read this before you buy."
        intro="Ingredient guides and simple routines, written so you can read a label for yourself."
        link={{ to: "/blog", label: "All articles" }}
      />

      <ul className="sv-content border-b border-[var(--dt-hair)]">
        {isLoading
          ? [0, 1, 2].map((i) => (
              <li key={i} aria-hidden="true" className="grid gap-4 border-t border-[var(--dt-hair)] py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] md:gap-10">
                <span className="block h-4 w-24 bg-[var(--dt-band)]" />
                <span className="block h-8 w-2/3 bg-[var(--dt-band)]" />
              </li>
            ))
          : latest.map((post) => (
              <li key={post.slug} className="border-t border-[var(--dt-hair)]">
                <Link
                  to={`/blog/${post.slug}`}
                  className="group grid gap-3 py-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--dt-cobalt)] md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] md:gap-10"
                >
                  <span className="flex flex-col gap-1 text-xs">
                    {post.tag && <span className="font-semibold text-[var(--dt-cobalt)]">{post.tag}</span>}
                    <span className="text-ink/65">{formatPostDate(post.publishedAt)} · {readingTimeLabel(post.readingTimeMinutes)}</span>
                  </span>
                  <span className="grid gap-x-10 gap-y-2 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] md:items-start">
                    <span className="dt-serif block text-[1.75rem] leading-[1.1] tracking-[-0.02em] group-hover:text-[var(--dt-cobalt)]">{post.title}</span>
                    <span className="line-clamp-3 text-sm leading-relaxed text-ink/75">{post.excerpt}</span>
                    <ArrowUpRight aria-hidden="true" className="hidden h-6 w-6 text-ink/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--dt-cobalt)] motion-reduce:transition-none md:block" />
                  </span>
                </Link>
              </li>
            ))}
      </ul>
    </section>
  );
};

export default SkinEdit;
