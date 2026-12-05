// Gives the woman in dept-hair-colour.jpg a natural warm skin tone (face, neck, shoulder).
// Run AFTER dept-colour.mjs. Skin is found as: not background (background = flood fill from the
// image edges over smooth, ground-like pixels) and not hair (dark). The mask is feathered so the
// tint fades in at the outline instead of stopping at a hard edge.
// usage: node hair-skin.mjs [--preview <mask.jpg>]
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let jpeg;
try { jpeg = require("jpeg-js"); } catch { jpeg = createRequire("C:/Users/charu/AppData/Local/Temp/claude/b06d3f7ffa950736/07a78756-d48b-479d-b8ec-58371685f54e/scratchpad/imgtool/package.json")("jpeg-js"); }

const FILE = "C:/Users/charu/beauty-dope-fe/public/home/dept-hair-colour.jpg";
const SRC_GREY = "C:/Users/charu/beauty-dope-fe/public/home/dept-hair.jpg"; // original, for clean edges
const img = jpeg.decode(fs.readFileSync(FILE), { useTArray: true });
const { width: W, height: H, data } = img;
const grey = jpeg.decode(fs.readFileSync(SRC_GREY), { useTArray: true }).data;
const lum = (d, i) => 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2];
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const N = W * H;

// luminance of the original photo, lightly smoothed (kills JPEG noise so the flood is stable)
const L = new Float32Array(N);
for (let i = 0; i < N; i++) L[i] = lum(grey, i);
const Ls = new Float32Array(N);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  let s = 0, c = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
    s += L[yy * W + xx]; c++;
  }
  Ls[y * W + x] = s / c;
}

// background flood fill from the left, top and right edges
const bg = new Uint8Array(N);
const q = new Int32Array(N); let qh = 0, qt = 0;
const seed = (i) => { if (!bg[i] && Ls[i] > 185) { bg[i] = 1; q[qt++] = i; } };
for (let x = 0; x < W; x++) seed(x);
for (let y = 0; y < H; y++) { seed(y * W); seed(y * W + W - 1); }
while (qh < qt) {
  const i = q[qh++], x = i % W, y = (i / W) | 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
    const j = yy * W + xx; if (bg[j]) continue;
    // ground is bright and changes slowly; the face outline has a soft dark contour that stops it
    if (Ls[j] > 185 && Math.abs(Ls[j] - Ls[i]) < 1.6) { bg[j] = 1; q[qt++] = j; }
  }
}

// skin = not background, not hair (hair is dark), and in the left/lower part of the frame
const raw = new Float32Array(N);
for (let i = 0; i < N; i++) {
  if (bg[i]) continue;
  const hairness = clamp01((112 - Ls[i]) / 35); // neck shadows (~115-150) count as skin
  raw[i] = 1 - hairness;
}
// close tiny holes, then feather: box blur radius 4
const blur = (src, R) => {
  const tmp = new Float32Array(N), out = new Float32Array(N);
  for (let y = 0; y < H; y++) { let s = 0; for (let x = -R; x < W + R; x++) { const a = Math.min(W - 1, Math.max(0, x + R)), b = Math.min(W - 1, Math.max(0, x - R - 1)); s += src[y * W + a] - (x - R - 1 >= 0 ? src[y * W + b] : 0); if (x >= 0 && x < W) tmp[y * W + x] = s / (2 * R + 1); } }
  for (let x = 0; x < W; x++) { let s = 0; for (let y = -R; y < H + R; y++) { const a = Math.min(H - 1, Math.max(0, y + R)), b = Math.min(H - 1, Math.max(0, y - R - 1)); s += tmp[a * W + x] - (y - R - 1 >= 0 ? tmp[b * W + x] : 0); if (y >= 0 && y < H) out[y * W + x] = s / (2 * R + 1); } }
  return out;
};
// drop thin slivers (the bright rim along the hair's outer edge): open with radius 6
const solid = new Float32Array(N); for (let i = 0; i < N; i++) solid[i] = raw[i] > 0.5 ? 1 : 0;
const er = blur(solid, 6); for (let i = 0; i < N; i++) er[i] = er[i] > 0.985 ? 1 : 0;
const di = blur(er, 6); const opened = new Float32Array(N);
for (let i = 0; i < N; i++) opened[i] = di[i] > 0.02 ? raw[i] : 0;
// keep only large connected skin areas (face, neck, shoulder); drop specks along the hair edge
{
  const lab = new Int32Array(N), sizes = [0]; const st = new Int32Array(N);
  for (let i = 0; i < N; i++) {
    if (lab[i] || opened[i] < 0.3) continue;
    const id = sizes.length; let n = 0, sp = 0; st[sp++] = i; lab[i] = id;
    while (sp) { const p = st[--sp]; n++; const x = p % W, y = (p / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx;
        if (!lab[j] && opened[j] >= 0.3) { lab[j] = id; st[sp++] = j; } } }
    sizes.push(n);
  }
  for (let i = 0; i < N; i++) if (!lab[i] || sizes[lab[i]] < 8000) opened[i] = 0;
  console.log("skin areas kept:", sizes.filter((n) => n >= 8000).join(", "));
}
const mask = blur(opened, 4);

if (process.argv[2] === "--preview") {
  const out = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) { const v = mask[i] * 255; out[i * 4] = v; out[i * 4 + 1] = bg[i] ? 60 : v; out[i * 4 + 2] = v; out[i * 4 + 3] = 255; }
  fs.writeFileSync(process.argv[3], jpeg.encode({ data: out, width: W, height: H }, 85).data);
  console.log("mask preview written");
  process.exit(0);
}

// warm, natural skin: map the photo's own shading onto a skin ramp (keeps every shadow and highlight)
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const STOPS = [[60, "#4a2a1d"], [120, "#7e4c36"], [165, "#b07656"], [200, "#c68b69"], [225, "#d49c7a"], [245, "#e0b08f"], [255, "#ebc3a6"]].map(([a, h]) => [a, hex(h)]);
const ramp = (v) => {
  if (v <= STOPS[0][0]) return STOPS[0][1];
  for (let k = 1; k < STOPS.length; k++) if (v <= STOPS[k][0]) {
    const [a, ca] = STOPS[k - 1], [b, cb] = STOPS[k], t = (v - a) / (b - a);
    return ca.map((c, n) => c + (cb[n] - c) * t);
  }
  return STOPS[STOPS.length - 1][1];
};
const STRENGTH = 0.92;
for (let i = 0; i < N; i++) {
  const m = mask[i] * STRENGTH; if (m <= 0.001) continue;
  const c = ramp(lum(data, i));
  for (let k = 0; k < 3; k++) data[i * 4 + k] = Math.round(data[i * 4 + k] + (c[k] - data[i * 4 + k]) * m);
}
fs.writeFileSync(FILE, jpeg.encode({ data, width: W, height: H }, 88).data);
console.log("skin tone applied to", FILE);
