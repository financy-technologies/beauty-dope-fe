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
    ask: "What do you want to work on?",
    picks: [
      { label: "Acne", to: "/skin-story?tab=guide&goal=acne", cta: "Find acne dupes", quip: "Don’t pick or pop. It makes marks last longer.", works: ["Salicylic acid", "Niacinamide", "Benzoyl peroxide", "Adapalene"], note: "Give anything new 6 to 8 weeks before you judge it." },
      { label: "Sensitive skin", to: "/skin-story?tab=guide&goal=sensitive-skin", cta: "Find gentle dupes", quip: "A shorter ingredient list gives your skin fewer things to react to.", works: ["Ceramides", "Centella", "Panthenol", "Oat extract"], note: "Fragrance is the most common irritant. Check the list for it." },
      { label: "Dark spots", to: "/skin-story?tab=guide&goal=dark-spots", cta: "Find spot-fading dupes", quip: "None of these work without daily sunscreen.", works: ["Vitamin C", "Niacinamide", "Alpha arbutin", "Azelaic acid"], note: "Fading marks takes months, not days. Sunscreen keeps them from coming back." },
      { label: "Dry skin", to: "/skin-story?tab=guide&goal=dry-skin", cta: "Find hydrating dupes", quip: "Dry skin needs ingredients that hold water, and something to seal them in.", works: ["Hyaluronic acid", "Ceramides", "Glycerin", "Squalane"], note: "Apply on damp skin and seal it in with a moisturiser." },
      { label: "Oily skin", to: "/skin-story?tab=guide&goal=oily-skin", cta: "Find oil-control dupes", quip: "Oily skin still needs moisturiser.", works: ["Niacinamide", "Salicylic acid", "Zinc PCA", "Clay"], note: "Stripping your skin dry makes it produce more oil." },
      { label: "Anti-ageing", to: "/skin-story?tab=guide&goal=anti-aging", cta: "Find anti-ageing dupes", quip: "Daily sunscreen does more against ageing than any serum, and costs about ₹300.", works: ["Retinol", "Peptides", "Vitamin C", "Sunscreen"], note: "Start retinol slow, two nights a week, and build up." },
    ],
  },
  category: {
    ask: "What are you shopping for?",
    picks: [
      { label: "Cleanser", to: "/browse?subcategory=cleanser", cta: "Find cleanser dupes", quip: "It's on your face for about 60 seconds. There's little reason to pay a premium for it.", works: ["Gentle surfactants", "Glycerin", "pH 5 to 6"], note: "If your face feels squeaky after washing, it's too harsh." },
      { label: "Moisturiser", to: "/browse?subcategory=moisturiser", cta: "Find moisturiser dupes", quip: "Much of the price is the jar. The formula is usually the cheaper part.", works: ["Ceramides", "Glycerin", "Squalane"], note: "Gel for oily skin, cream for dry. That's most of the decision." },
      { label: "Sunscreen", to: "/browse?subcategory=sunscreen", cta: "Find sunscreen dupes", quip: "Two finger-lengths, every morning, indoors too.", works: ["SPF 50", "PA++++", "Broad spectrum"], note: "The best sunscreen is the one you'll actually wear daily." },
      { label: "Serum", to: "/browse?subcategory=serum", cta: "Find serum dupes", quip: "This is where the actives live. Compare the percentages.", works: ["Active + its %", "Short ingredient list"], note: "Same active at the same strength usually works the same." },
      { label: "Foundation", to: "/browse?subcategory=foundation", cta: "Find foundation dupes", quip: "Match the shade first. The brand matters least.", works: ["Your undertone", "Finish: matte or dewy", "Coverage level"], note: "Test on your jawline in daylight, not on your hand." },
      { label: "Lipstick", to: "/browse?subcategory=lipstick", cta: "Find lipstick dupes", quip: "A very similar shade can cost ₹2,000 under one brand and far less under another.", works: ["Shade", "Finish", "Wear time"], note: "Swatch photos on brown skin tell you more than the name of the shade." },
    ],
  },
  active: {
    ask: "Which ingredient do you want to know about?",
    picks: [
      { label: "Retinol", to: "/skin-story?tab=ingredients&q=retinol", cta: "Find retinol dupes", quip: "Use it at night, start slowly, and wear sunscreen the next morning.", works: ["Fine lines", "Texture", "Acne"], note: "Skip it if you're pregnant, and don't mix it with acids on the same night." },
      { label: "Vitamin C", to: "/skin-story?tab=ingredients&q=vitamin c", cta: "Find vitamin C dupes", quip: "Helps with dullness and uneven tone. Store the bottle away from sunlight.", works: ["Dullness", "Dark spots", "Uneven tone"], note: "If it has turned dark orange, it has oxidised. Replace it." },
      { label: "Niacinamide", to: "/skin-story?tab=ingredients&q=niacinamide", cta: "Find niacinamide dupes", quip: "Works well alongside most other ingredients.", works: ["Oil control", "Redness", "Marks"], note: "5% does the job. Higher numbers aren't always better." },
      { label: "Hyaluronic acid", to: "/skin-story?tab=ingredients&q=hyaluronic acid", cta: "Find hyaluronic dupes", quip: "Draws water into the skin and holds it there.", works: ["Dehydration", "Plumpness"], note: "Put it on damp skin, then moisturiser on top." },
      { label: "AHA", to: "/skin-story?tab=ingredients&q=aha", cta: "Find AHA dupes", quip: "Exfoliates the surface. Two or three nights a week at most.", works: ["Glow", "Texture", "Dullness"], note: "Glycolic and lactic acid are the common ones. Lactic is gentler." },
      { label: "BHA", to: "/skin-story?tab=ingredients&q=bha", cta: "Find BHA dupes", quip: "Oil-soluble, so it can work inside the pore.", works: ["Blackheads", "Clogged pores", "Acne"], note: "Salicylic acid is the BHA you'll see on labels." },
    ],
  },
};

export type Mode = keyof typeof MODES;
