import Header from "@/components/layout/Header";
import DetectiveHome from "@/components/home/detective/DetectiveHome";
import HomeFooter from "@/components/home/detective/HomeFooter";
import SEO from "@/components/SEO";

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "Skinevora — Cheaper dupes for expensive skincare & makeup",
  "description": "See what is inside any skincare or makeup product and find cheaper products with the same formula. 2,500+ ingredient-checked dupe pairs on Skinevora.",
  "url": "https://skinevora.com/",
  "breadcrumb": {
    "@type": "BreadcrumbList",
    "itemListElement": [{ "@type": "ListItem", "position": 1, "name": "Home", "item": "https://skinevora.com/" }]
  }
};

const Index = () => {
  return (
    // `detective` scopes the homepage-only theme (pink pop detective, see src/index.css).
    // Other directions (minimal/, casefile/, pixel Landing.tsx) are kept in the repo, unused.
    <div className="detective min-h-screen flex flex-col">
      <SEO
        title="Cheaper dupes for expensive skincare & makeup"
        canonical="/"
        description="See what is inside any skincare or makeup product and find cheaper products with the same formula. 2,500+ ingredient-checked dupe pairs, free on Skinevora. Brands can't pay to rank."
        jsonLd={HOME_JSON_LD}
      />
      <Header />
      <main className="flex-1">
        <DetectiveHome />
      </main>
      <HomeFooter />
    </div>
  );
};

export default Index;
