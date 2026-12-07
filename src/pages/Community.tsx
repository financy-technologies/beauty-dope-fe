import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";

const HIGHLIGHTS = [
  "Users rate and comment on how well a dupe performs.",
  "The best-reviewed matches appear in trending recommendations.",
  "Feedback helps us rank results more accurately.",
];

const Community = () => (
  <div className="min-h-screen flex flex-col">
    <SEO
      title="Community reviews of skincare dupes"
      description="Read user reviews of skincare dupes and rate the ones you've tried. Your feedback helps rank ingredient-matched alternatives on Skinevora."
      canonical="/community"
      keywords="skincare community, dupe reviews, skincare reviews, beauty community"
    />
    <Header />
    <main className="flex-1">
      <section className="bg-gradient-hero py-16 md:py-20">
        <div className="container px-4 md:px-6 text-center">
          <p className="dt-section-label mb-2">Community</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Reviews from people who use the products</h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            User reviews show how a match performs on skin, not just on paper.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <div className="mx-auto max-w-3xl space-y-3">
            {HIGHLIGHTS.map((item) => (
              <div key={item} className="rounded-none border border-border bg-card p-4 text-sm text-muted-foreground">
                {item}
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/browse" className="rounded bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Browse dupes</Link>
            <Link to="/favorites" className="rounded-none border border-border px-5 py-2.5 text-sm font-semibold text-foreground">Saved items</Link>
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default Community;
