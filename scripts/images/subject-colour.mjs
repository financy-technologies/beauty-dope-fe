// Makes, for each department photo, a "base" (85% desaturated, as the page shows it at rest)
// and a "hover" version where only the main object is coloured. Background pixels are copied
// from the base unchanged, so a crossfade between the two never moves the background.
import fs from "node:fs";
import jpeg from "jpeg-js";

const SRC = "C:/Users/charu/beauty-dope-fe/public/home";
const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// gradient map: luminance 0..255 -> colour through stops
function gradient(stops) {
  const s = stops.map(([at, h]) => [at, hex(h)]);
  return (L) => {
    for (let i = 1; i < s.length; i++) if (L <= s[i][0]) {
      const [a, ca] = s[i - 1], [b, cb] = s[i], t = (L - a) / (b - a || 1);
      return ca.map((c, k) => c + (cb[k] - c) * t);
    }
    return s[s.length - 1][1];
  };
}

function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const JOBS = {
  skin: {
    // the serum bottle: body, shoulder, collar, bulb, the fallen dropper and its glass tip
    region: (x, y) =>
      (x >= 242 && x <= 579 && y >= 452 && y <= 988) ||
      ((x - 410.5) ** 2 / 168 ** 2 + (y - 988) ** 2 / 14 ** 2 <= 1) ||
      (y >= 405 && y < 470 && x >= 293 - (y - 405) * 0.8 && x <= 521 + (y - 405) * 0.9) ||
      (x >= 292 && x <= 522 && y >= 245 && y < 412) ||
      (x >= 348 && x <= 470 && y >= 120 && y < 250) ||
      ((x - 409) ** 2 / 61 ** 2 + (y - 128) ** 2 / 60 ** 2 <= 1) ||
      inPoly(x, y, [[577, 775], [705, 742], [830, 775], [860, 812], [848, 848], [765, 965], [600, 984], [577, 962]]) ||
      inPoly(x, y, [[136, 955], [205, 910], [252, 902], [252, 978], [172, 1000], [138, 988]]),
    alpha: (r, g, b, L) => clamp01((247 - L) / 16),
    colour: gradient([[0, "#1a0f06"], [70, "#5a3510"], [150, "#b8742a"], [205, "#e7b46a"], [255, "#fbe9c8"]]),
  },
  makeup: {
    // the brush is the only warm, saturated thing on a neutral ground; its black ferrule by darkness
    region: (x, y) => x >= 340 && x <= 565 && y >= 250 && y <= 960,
    alpha: (r, g, b, L) => clamp01((Math.max(r, g, b) - Math.min(r, g, b) - 14) / 22) || (L < 95 ? 1 : 0),
    colour: null, // keep the photo's own colours
    boost: 1.12,
  },
  hair: {
    // the hair is the dark mass; face, neck and the pale ground stay as they are
    region: () => true,
    alpha: (r, g, b, L) => clamp01((150 - L) / 55),
    colour: gradient([[0, "#110a08"], [35, "#2b1710"], [80, "#4f2d1f"], [130, "#764a33"], [190, "#b08566"], [255, "#ece0d4"]]),
  },
};

for (const [name, job] of Object.entries(JOBS)) {
  const raw = jpeg.decode(fs.readFileSync(`${SRC}/dept-${name}.jpg`), { useTArray: true });
  const { width: W, height: H, data } = raw;
  const base = Buffer.alloc(data.length), hover = Buffer.alloc(data.length);
  let coloured = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2], L = lum(r, g, b);
    // base: 85% towards grey (CSS grayscale(0.85) look)
    const br = r + (L - r) * 0.85, bg = g + (L - g) * 0.85, bb = b + (L - b) * 0.85;
    base[i] = br; base[i + 1] = bg; base[i + 2] = bb; base[i + 3] = 255;
    const a = job.region(x, y) ? job.alpha(r, g, b, L) : 0;
    let cr = br, cg = bg, cb = bb;
    if (a > 0) {
      coloured++;
      let c;
      if (job.colour) c = job.colour(L);
      else { const k = job.boost || 1; c = [L + (r - L) * k, L + (g - L) * k, L + (b - L) * k]; }
      cr = br + (c[0] - br) * a; cg = bg + (c[1] - bg) * a; cb = bb + (c[2] - bb) * a;
    }
    hover[i] = Math.max(0, Math.min(255, cr)); hover[i + 1] = Math.max(0, Math.min(255, cg)); hover[i + 2] = Math.max(0, Math.min(255, cb)); hover[i + 3] = 255;
  }
  fs.writeFileSync(`${SRC}/dept-${name}-base.jpg`, jpeg.encode({ data: base, width: W, height: H }, 84).data);
  fs.writeFileSync(`${SRC}/dept-${name}-hover.jpg`, jpeg.encode({ data: hover, width: W, height: H }, 84).data);
  console.log(name, `${W}x${H}`, `coloured ${(coloured / (W * H) * 100).toFixed(1)}% of pixels`);
}
