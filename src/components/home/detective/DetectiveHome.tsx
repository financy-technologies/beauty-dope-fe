import Hero from "./Hero";
import { BeautyMyths } from "./Sections";
import HowWeRead from "./HowWeRead";
import Famous from "./Famous";
import Mission from "./Mission";
import SkinEdit from "./SkinEdit";

// Homepage order (7 Dec 2026, ingredient-first): hero + search → famous products by what's inside →
// mission → reading the label (myths) → how we read a product → The Skin Edit → footer. No lifestyle photos.
const DetectiveHome = () => (
  <>
    <Hero />
    <Famous />
    <Mission />
    <section id="beauty-myths" aria-label="Reading the label" className="sv-section mx-auto max-w-[88rem] scroll-mt-24 px-4 md:px-10">
      <BeautyMyths />
    </section>
    <HowWeRead />
    <SkinEdit />
  </>
);

export default DetectiveHome;
