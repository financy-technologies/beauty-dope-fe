// Shared by the hero "explore by" menus and the "Start here" picker.

export type Pick = {
  label: string;
  to: string;           // main CTA
  cta: string;
  quip: string;         // what the mascot says
  works: string[];      // ingredients that actually do the job
  note: string;         // one honest line
};

export const MODES: Record<string, { ask: string; picks: Pick[] }> = {
  "skin goal": {
    ask: "What’s bugging your skin?",
    picks: [
      { label: "Acne", to: "/skin-guide?goal=acne", cta: "Find acne dupes", quip: "Hands off. Popping is not a skincare step.", works: ["Salicylic acid", "Niacinamide", "Benzoyl peroxide", "Adapalene"], note: "Give anything new 6 to 8 weeks before you judge it." },
      { label: "Sensitive skin", to: "/skin-guide?goal=sensitive-skin", cta: "Find gentle dupes", quip: "Fewer ingredients, fewer surprises.", works: ["Ceramides", "Centella", "Panthenol", "Oat extract"], note: "Fragrance is the usual troublemaker. Check the list for it." },
      { label: "Dark spots", to: "/skin-guide?goal=dark-spots", cta: "Find spot-fading dupes", quip: "None of this works without sunscreen. None.", works: ["Vitamin C", "Niacinamide", "Alpha arbutin", "Azelaic acid"], note: "Fading marks takes months, not days. Sunscreen keeps them from coming back." },
      { label: "Dry skin", to: "/skin-guide?goal=dry-skin", cta: "Find hydrating dupes", quip: "Thirsty skin. Not a thirsty wallet.", works: ["Hyaluronic acid", "Ceramides", "Glycerin", "Squalane"], note: "Apply on damp skin and seal it in with a moisturiser." },
      { label: "Oily skin", to: "/skin-guide?goal=oily-skin", cta: "Find oil-control dupes", quip: "Oily skin still needs moisturiser. Sorry, babe.", works: ["Niacinamide", "Salicylic acid", "Zinc PCA", "Clay"], note: "Stripping your skin dry makes it pump out more oil." },
      { label: "Anti-ageing", to: "/skin-guide?goal=anti-aging", cta: "Find anti-ageing dupes", quip: "The best anti-ageing product costs ₹300. It's called sunscreen.", works: ["Retinol", "Peptides", "Vitamin C", "Sunscreen"], note: "Start retinol slow, two nights a week, and build up." },
    ],
  },
  category: {
    ask: "What’s running out on your shelf?",
    picks: [
      { label: "Cleanser", to: "/browse?subcategory=cleanser", cta: "Find cleanser dupes", quip: "It's on your face for 60 seconds. Don't pay expensive-brand prices for it.", works: ["Gentle surfactants", "Glycerin", "pH 5 to 6"], note: "If your face feels squeaky after washing, it's too harsh." },
      { label: "Moisturiser", to: "/browse?subcategory=moisturiser", cta: "Find moisturiser dupes", quip: "You're paying for the jar. The cream is the cheap part.", works: ["Ceramides", "Glycerin", "Squalane"], note: "Gel for oily skin, cream for dry. That's most of the decision." },
      { label: "Sunscreen", to: "/browse?subcategory=sunscreen", cta: "Find sunscreen dupes", quip: "Two fingers' worth. Every single morning. Yes, indoors too.", works: ["SPF 50", "PA++++", "Broad spectrum"], note: "The best sunscreen is the one you'll actually wear daily." },
      { label: "Serum", to: "/browse?subcategory=serum", cta: "Find serum dupes", quip: "This is where the actives live. Compare the percentages.", works: ["Active + its %", "Short ingredient list"], note: "Same active at the same strength usually works the same." },
      { label: "Foundation", to: "/browse?subcategory=foundation", cta: "Find foundation dupes", quip: "Shade match first. Logo last.", works: ["Your undertone", "Finish: matte or dewy", "Coverage level"], note: "Test on your jawline in daylight, not on your hand." },
      { label: "Lipstick", to: "/browse?subcategory=lipstick", cta: "Find lipstick dupes", quip: "Same shade, different bullet. Guess which one costs ₹2,000.", works: ["Shade", "Finish", "Wear time"], note: "Swatch photos on brown skin tell you more than the name of the shade." },
    ],
  },
  active: {
    ask: "Which ingredient are you curious about?",
    picks: [
      { label: "Retinol", to: "/ingredients?q=retinol", cta: "Find retinol dupes", quip: "Night only. Start slow. Sunscreen next morning, no excuses.", works: ["Fine lines", "Texture", "Acne"], note: "Skip it if you're pregnant, and don't mix it with acids on the same night." },
      { label: "Vitamin C", to: "/ingredients?q=vitamin c", cta: "Find vitamin C dupes", quip: "Glow in a bottle. Keep the bottle away from sunlight though.", works: ["Dullness", "Dark spots", "Uneven tone"], note: "If it's turned dark orange, it has oxidised. Time for a new one." },
      { label: "Niacinamide", to: "/ingredients?q=niacinamide", cta: "Find niacinamide dupes", quip: "The ingredient that gets along with literally everyone.", works: ["Oil control", "Redness", "Marks"], note: "5% does the job. Higher numbers aren't always better." },
      { label: "Hyaluronic acid", to: "/ingredients?q=hyaluronic acid", cta: "Find hyaluronic dupes", quip: "A big glass of water for your face.", works: ["Dehydration", "Plumpness"], note: "Put it on damp skin, then moisturiser on top." },
      { label: "AHA", to: "/ingredients?q=aha", cta: "Find AHA dupes", quip: "Glass-skin energy. Two or three nights a week, max.", works: ["Glow", "Texture", "Dullness"], note: "Glycolic and lactic acid are the common ones. Lactic is gentler." },
      { label: "BHA", to: "/ingredients?q=bha", cta: "Find BHA dupes", quip: "Goes inside your pores and cleans house.", works: ["Blackheads", "Clogged pores", "Acne"], note: "Salicylic acid is the BHA you'll see on labels." },
    ],
  },
};

export type Mode = keyof typeof MODES;
