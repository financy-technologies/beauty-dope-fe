import Hero from "./Hero";
import TwoSides from "./TwoSides";
import StartHere from "./StartHere";
import { Departments, MostLoved, Voices, WeeklyDupes } from "./Sections";

// Minimal homepage in the live skinevora.com palette (teal #227D92 + terracotta).
// Same section order as the previous homepage:
// hero → label/inside frame → start here → departments → most-loved → this week's dupes
// (+ real reviews when there are any). The ring-and-photo circle appears once, in the hero.
const MinimalHome = () => (
  <>
    <Hero />
    <TwoSides />
    <StartHere />
    <Departments />
    <MostLoved />
    <WeeklyDupes />
    <Voices />
  </>
);

export default MinimalHome;
