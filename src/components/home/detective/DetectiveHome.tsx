import Hero from "./Hero";
import { BeautyMyths, Departments, TheMethod } from "./Sections";
import Picks from "./Picks";
import SkinEdit from "./SkinEdit";

// Homepage order (29 Nov): hook (mascot hero + search) → what we do (this week's dupes ⇄
// most-loved) → the problem (beauty myths) → browse (departments) → the proof (how we match) → read more (The Skin Edit, the blog) → footer.
const DetectiveHome = () => (
  <>
    <Hero />
    <Picks />
    <section id="beauty-myths" aria-label="Beauty myths" className="scroll-mt-24">
      <div className="sv-section mx-auto max-w-6xl px-4 md:px-8">
        <BeautyMyths />
      </div>
    </section>
    <Departments />
    <section id="how-we-match" aria-label="How we match" className="sv-section mx-auto max-w-6xl scroll-mt-24 px-4 md:px-8">
      <TheMethod />
    </section>
    <SkinEdit />
  </>
);

export default DetectiveHome;
