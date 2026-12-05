// ─── Mascot customisation ──────────────────────────────────────────────────────
// Every look option for the homepage mascot lives here. Change MASCOT_DEFAULTS
// (or pass props to <Mascot />) to restyle her everywhere at once.

export const SKIN_TONES = {
  fair:     { label: "Fair",         base: "#ecc29e", shade: "#d6a47c" },
  wheatish: { label: "Wheatish",     base: "#d9a179", shade: "#bf855c" },
  golden:   { label: "Golden brown", base: "#c4885b", shade: "#a66d43" },
  dusky:    { label: "Dusky",        base: "#9c6542", shade: "#7f4e2f" },
  deep:     { label: "Deep",         base: "#6f4529", shade: "#57341d" },
} as const;

export const HAIR_COLOURS = {
  black:     "#1c1414",
  darkBrown: "#3a2318",
  burgundy:  "#4a1726",
} as const;

export const LENS_COLOURS = {
  pink:  "#ff6fb0",
  black: "#2a2128",
  amber: "#e8a33d",
} as const;

export type SkinTone = keyof typeof SKIN_TONES;
export type HairColour = keyof typeof HAIR_COLOURS;
export type LensColour = keyof typeof LENS_COLOURS;
export type HairStyle = "braids" | "bun" | "open";

export interface MascotLook {
  skin: SkinTone;
  hair: HairStyle;
  hairColour: HairColour;
  sunglasses: boolean;
  lens: LensColour;
  headphones: boolean;
  bindi: boolean;
  nosePin: boolean;
  jhumkas: boolean;
}

export const MASCOT_DEFAULTS: MascotLook = {
  skin: "golden",
  hair: "braids",
  hairColour: "black",
  sunglasses: true,
  lens: "pink",
  headphones: true,
  bindi: false,
  nosePin: true,
  jhumkas: false,
};

// What she says. Hero greeting is fixed; the rest rotate in the mascot section.
export const HERO_GREETING = "Hi gorgeous. What are we not overpaying for today?";

export const QUIPS = [
  "Mummy asked why my moisturiser costs more than her saree. Fair question.",
  "Chemical-free? Even water is a chemical, yaar.",
  "Niacinamide is niacinamide. The fancy jar is just a jar.",
  "My budget is ₹999. My standards are La Mer. We make it work.",
  "\"Clinically proven\" on how many people, babe? Twelve?",
  "I read the ingredient list so you don't have to squint at the back of the box.",
  "Same formula, different price tag, same glow.",
  "Don't fund the marketing team's Goa trip. Fund your own.",
  "If the dupe works, the logo was the most expensive ingredient.",
];
