// Builds the hero mascot (public/home/mascot-peep.svg) from Open Peeps pieces
// (CC0 artwork by Pablo Stanley, react-peeps MIT).
//
// To make a new mascot, in an empty temp folder:
//   npm i react@18.3.1 react-dom@18.3.1 react-peeps@0.1.10
//   node <path>/build-mascot.cjs "LongCurly,Cheeky,SunglassWayfarer,ArmsCrossed"
// Arguments are HAIR,FACE,ACCESSORY,BODY. See node_modules/react-peeps/lib/peeps for every option
// (hair: LongCurly, Bun, Afro, Hijab…; face: Cheeky, Smile, Contempt…; body: ArmsCrossed, Whatever…).
// It writes mascot-raw.svg with the sunglasses in teal; crop its viewBox to the drawing and
// save it over public/home/mascot-peep.svg.
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const Peep = require("react-peeps").default;
const fs = require("fs");
const [HAIR, FACE, ACCESSORY, BODY] = (process.argv[2] || "LongCurly,Cheeky,SunglassWayfarer,ArmsCrossed").split(",");
const INK = "#2a2a2d", SKIN = "#fffdfd", TEAL = "#195c6c";
const props = { strokeColor: INK, backgroundColor: SKIN, style: { width: 850, height: 1200 } };
const full = renderToStaticMarkup(React.createElement(Peep, { ...props, hair: HAIR, face: FACE, accessory: ACCESSORY, body: BODY }));
const bare = renderToStaticMarkup(React.createElement(Peep, { ...props, hair: HAIR, face: FACE, body: BODY }));
const bareSet = new Set(bare.match(/<path[^>]*>/g));
// colour the accessory (the sunglasses) teal
const out = full.replace(/<path[^>]*>/g, (p) => (bareSet.has(p) ? p : p.replace(/fill="[^"]*"/, `fill="${TEAL}"`)));
fs.writeFileSync("mascot-raw.svg", out.replace(/^<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 1200">'));
console.log("built", HAIR, FACE, ACCESSORY, BODY, "| teal paths:", (out.match(new RegExp(TEAL, "g")) || []).length);
