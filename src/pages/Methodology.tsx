import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";

const STEPS = [
  {
    title: "1. Reading the ingredient list",
    content:
      "We clean up each ingredient list so the same ingredient is always written the same way, pick out the key actives, and map alternative names to one standard name.",
  },
  {
    title: "2. Comparing formulas",
    content:
      "Products are compared on shared actives, supporting ingredient families and product category to estimate how similar the formulas are.",
  },
  {
    title: "3. Ranking",
    content:
      "Matches are ranked by similarity score, price difference and user feedback, so the most practical alternatives come first.",
  },
  {
    title: "4. User feedback",
    content:
      "User ratings and reviews show whether a match holds up in use, and we use them to improve future recommendations.",
  },
];

const Methodology = () => (
  <div className="min-h-screen flex flex-col">
    <SEO
      title="Methodology"
      description="How Skinevora matches products: reading the ingredient list, comparing formulas, and ranking the results."
      canonical="/methodology"
    />
    <Header />
    <main className="flex-1">
      <section className="bg-gradient-hero py-16 md:py-20">
        <div className="container px-4 md:px-6">
          <div className="mx-auto max-w-3xl">
            <p className="dt-section-label mb-2">Company</p>
            <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">How we match products</h1>
            <p className="mt-4 text-muted-foreground">
              Recommendations are built from the ingredient list, not marketing copy. Here is how matching and scoring work.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <div className="mx-auto max-w-3xl space-y-4">
            {STEPS.map((step) => (
              <div key={step.title} className="rounded-none border border-border bg-card p-5">
                <h2 className="font-display text-xl font-semibold tracking-tight">{step.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default Methodology;
