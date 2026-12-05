import CaseHero from "./CaseHero";
import LabelBusted from "./LabelBusted";
import StartBand from "./StartBand";
import MascotTalk from "./MascotTalk";
import Departments from "./Departments";
import CaseClosed from "./CaseClosed";

// Homepage, "case file" direction: light paper, ink + one pink, square corners.
// Section order: hook + search → myth-busting → where to start → how it works
// (with the mascot's jokes) → departments → featured dupes.
const CaseFileHome = () => (
  <>
    <CaseHero />
    <LabelBusted />
    <StartBand />
    <MascotTalk />
    <Departments />
    <CaseClosed />
  </>
);

export default CaseFileHome;
