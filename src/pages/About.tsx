import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { FlaskConical, Users, ShieldCheck, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";

const VALUES = [
  {
    icon: FlaskConical,
    title: "The formula comes first",
    description: "Every dupe we suggest is based on the ingredient list: the key actives, the type of formula, and how closely the two lists overlap.",
  },
  {
    icon: ShieldCheck,
    title: "Honest match scores",
    description: "We show how closely each product matches. A 72% match is not a 100% match, and we say so.",
  },
  {
    icon: Users,
    title: "Checked by users",
    description: "Users rate and review the dupes they try. Their feedback helps us rank results and keeps recommendations honest.",
  },
  {
    icon: Zap,
    title: "Savings worth having",
    description: "We focus on products where the price difference is real, not a few rupees. The average Skinevora user saves ₹4,000+ per year.",
  },
];

const About = () => (
  <div className="min-h-screen flex flex-col">
    <SEO
      title="About Us"
      description="Skinevora reads the ingredient list so you can see what you're paying for and find the same formula for less. Why we built it and how we work."
      canonical="/about"
    />
    <Header />
    <main className="flex-1">

      {/* Hero */}
      <section className="bg-gradient-hero py-20 md:py-28">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <p className="dt-section-label mb-2">About</p>
            <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
              Skincare should be judged<br />
              <span>on what's inside</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground md:text-lg">
              Skincare is sold on packaging, promises and price. Skinevora reads the ingredient list
              so you can see what you're paying for, and find the same formula for less.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <div className="mx-auto max-w-3xl space-y-6 text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Why we built this</h2>
            <p className="text-muted-foreground leading-relaxed">
              A ₹20,000 serum and a ₹500 serum can share nearly identical active ingredients, and
              the packaging won't tell you. Skinevora puts ingredient lists side by side so you can
              compare them yourself and find ingredient-matched alternatives, whatever your budget.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Nobody pays to rank. We don't take brand sponsorships, and we don't recommend products
              we haven't analysed. Every recommendation comes from our ingredient-matching engine and
              is checked against user reviews.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight">What we stand for</h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-none bg-card p-6 shadow-soft"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-none bg-primary/10">
                  <v.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 font-display text-lg font-semibold">{v.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{v.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24">
        <div className="container px-4 md:px-6 text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight">Check a product</h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Search any product to see what's in it and which cheaper products share the formula.
          </p>
          <Link
            to="/browse"
            className="mt-8 inline-flex items-center gap-2 rounded bg-primary px-8 py-3.5 text-sm font-semibold text-primary-foreground shadow-gold transition-all hover:bg-primary/90"
          >
            Browse dupes
          </Link>
        </div>
      </section>

    </main>
    <Footer />
  </div>
);

export default About;
