// Department photos, always in colour, on ONE shared background: the makeup photo's ground.
// Subject colour comes from dept-<name>-hover.jpg (made by subject-colour.mjs). Background pixels
// are re-toned to the makeup ground field G(x,y), keeping half of their local shading (contact
// shadows, soft falloff) so they still read as photographs. Writes dept-<name>-colour.jpg.
import fs from "node:fs";
import jpeg from "jpeg-js";

const SRC = "C:/Users/charu/beauty-dope-fe/public/home";
const W = 900, H = 1125;
const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const clamp = (v) => Math.max(0, Math.min(255, v));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const load = (f) => jpeg.decode(fs.readFileSync(`${SRC}/${f}`), { useTArray: true }).data;

function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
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

// normalised box blur of luminance over pixels where mask=1 (integral images)
function maskedBlur(Ls, mask, R) {
  const S = new Float64Array((W + 1) * (H + 1)), C = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, j = (y + 1) * (W + 1) + (x + 1);
    S[j] = Ls[i] * mask[i] + S[j - 1] + S[j - (W + 1)] - S[j - (W + 1) - 1];
    C[j] = mask[i] + C[j - 1] + C[j - (W + 1)] - C[j - (W + 1) - 1];
  }
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = R, s = 0, c = 0;
    for (; r <= R * 8; r *= 2) {            // grow the window until it sees enough ground
      const x0 = Math.max(0, x - r), x1 = Math.min(W, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(H, y + r + 1);
      s = S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0];
      c = C[y1 * (W + 1) + x1] - C[y0 * (W + 1) + x1] - C[y1 * (W + 1) + x0] + C[y0 * (W + 1) + x0];
      if (c > r * r * 0.5) break;
    }
    out[y * W + x] = c ? s / c : 220;
  }
  return out;
}

// smooth ground model: least-squares quadratic surface L(x,y) over masked pixels (no blocks, no seams)
function fitQuad(Ls, mask) {
  const n = 6, A = Array.from({ length: n }, () => new Float64Array(n)), v = new Float64Array(n);
  for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) {
    const i = y * W + x; if (!mask[i]) continue;
    const u = x / W - 0.5, w = y / H - 0.5, f = [1, u, w, u * u, w * w, u * w];
    for (let a = 0; a < n; a++) { v[a] += f[a] * Ls[i]; for (let b = 0; b < n; b++) A[a][b] += f[a] * f[b]; }
  }
  for (let c = 0; c < n; c++) {               // Gauss-Jordan
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [v[c], v[p]] = [v[p], v[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let b = c; b < n; b++) A[r][b] -= k * A[c][b]; v[r] -= k * v[c]; }
  }
  const co = v.map((val, i) => val / A[i][i]);
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W - 0.5, w = y / H - 0.5;
    out[y * W + x] = co[0] + co[1] * u + co[2] * w + co[3] * u * u + co[4] * w * w + co[5] * u * w;
  }
  return out;
}

// ── the target ground: the makeup photo, with the brush masked out ──────────────
const mk = load("dept-makeup-hover.jpg");
const mkL = new Float32Array(W * H), mkMask = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
  const x = i % W, y = (i / W) | 0;
  mkL[i] = lum(mk[i * 4], mk[i * 4 + 1], mk[i * 4 + 2]);
  // brush + its shadow live in this column; everything else is ground
  mkMask[i] = x >= 300 && x <= 600 && y >= 230 && y <= 990 ? 0 : 1;
}
const G = fitQuad(mkL, mkMask);
// the makeup ground's own tint (it is a desaturated original: nearly neutral, a hair cool)
let tr = 0, tg = 0, tb = 0, tn = 0;
for (let i = 0; i < W * H; i++) if (mkMask[i]) { const L = mkL[i] || 1; tr += mk[i * 4] / L; tg += mk[i * 4 + 1] / L; tb += mk[i * 4 + 2] / L; tn++; }
const TINT = [tr / tn, tg / tn, tb / tn];
console.log("makeup ground tint", TINT.map((v) => v.toFixed(3)).join(", "));

// ── per photo: which pixels are subject (0..1), anything extra to colour ────────
const SKIN_REGION = (x, y) =>
  (x >= 242 && x <= 579 && y >= 452 && y <= 988) ||
  ((x - 410.5) ** 2 / 168 ** 2 + (y - 988) ** 2 / 14 ** 2 <= 1) ||
  (y >= 405 && y < 470 && x >= 293 - (y - 405) * 0.8 && x <= 521 + (y - 405) * 0.9) ||
  (x >= 292 && x <= 522 && y >= 245 && y < 412) ||
  (x >= 348 && x <= 470 && y >= 120 && y < 250) ||
  ((x - 409) ** 2 / 61 ** 2 + (y - 128) ** 2 / 60 ** 2 <= 1) ||
  inPoly(x, y, [[577, 775], [705, 742], [830, 775], [860, 812], [848, 848], [765, 965], [600, 984], [577, 962]]) ||
  inPoly(x, y, [[136, 955], [205, 910], [252, 902], [252, 978], [172, 1000], [138, 988]]);

// ground mask for each photo's own smooth background field B (subject excluded)
const JOBS = {
  makeup: null, // already on the target ground: copy as is
  skin: { ground: (x, y, L) => !SKIN_REGION(x, y) },
  hair: { ground: (x, y, L) => L > 175 && (x < 95 || y < 110 || x > 870 || (y < 400 && x < 170) || (y > 720 && x < 250)) },
};

for (const [name, job] of Object.entries(JOBS)) {
  const hv = load(`dept-${name}-hover.jpg`);
  const out = Buffer.alloc(W * H * 4);
  if (!job) {
    out.set(hv);
  } else {
    const L0 = new Float32Array(W * H), gm = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const x = i % W, y = (i / W) | 0;
      L0[i] = lum(hv[i * 4], hv[i * 4 + 1], hv[i * 4 + 2]);
      gm[i] = job.ground(x, y, L0[i]) ? 1 : 0;
    }
    const B = fitQuad(L0, gm);
    // smooth tone shift: this photo's ground -> the makeup ground. No cut-out, so no edges;
    // the subject moves with the same gentle field, so its colour and detail stay intact.
    for (let i = 0; i < W * H; i++) {
      const shift = G[i] - B[i];
      for (let k = 0; k < 3; k++) out[i * 4 + k] = clamp(hv[i * 4 + k] + shift * TINT[k]);
      out[i * 4 + 3] = 255;
    }
  }
  fs.writeFileSync(`${SRC}/dept-${name}-colour.jpg`, jpeg.encode({ data: out, width: W, height: H }, 86).data);
  console.log("wrote", `dept-${name}-colour.jpg`);
}
