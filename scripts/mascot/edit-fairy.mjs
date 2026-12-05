// Edits the Canva mascot: attitude (lids, raised brow, smirk), Skinevora colours (teal coat, rose
// star, visible wings) and a transparent background. Runs the pixel work in a headless browser canvas.
// usage: node edit.mjs <src.png> <out.png>
import { createRequire } from "module"; import fs from "fs";
const require = createRequire("C:/Users/charu/beauty-dope-fe/package.json");
const puppeteer = require("puppeteer");
const [src, out] = process.argv.slice(2);
const b = await puppeteer.launch({ headless: true, executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" });
const p = await b.newPage();
await p.setContent("<body></body>");
const dataUrl = "data:image/png;base64," + fs.readFileSync(src).toString("base64");
const result = await p.evaluate(async (dataUrl) => {
  const img = new Image(); img.src = dataUrl; await img.decode();
  const W = img.width, H = img.height;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d"); c.drawImage(img, 0, 0);
  const px = (x, y) => Array.from(c.getImageData(x, y, 1, 1).data.slice(0, 3));
  const avg = (pts) => { const a = [0, 0, 0]; pts.forEach(([x, y]) => px(x, y).forEach((v, i) => (a[i] += v))); return a.map((v) => Math.round(v / pts.length)); };
  const rgb = (a) => `rgb(${a[0]},${a[1]},${a[2]})`;

  // ---------- 1. attitude ----------
  const skinUpper = avg([[355, 185], [365, 185], [360, 192], [350, 179], [372, 179]]);
  const skinLower = avg([[365, 290], [350, 322], [380, 322], [340, 290]]);
  const brow = avg([[315, 200], [320, 202], [412, 200], [418, 202]]);
  const lash = [28, 20, 20];

  c.save(); c.filter = "blur(0.6px)";
  c.fillStyle = rgb(skinUpper);
  // heavy upper lids on both eyes (cover the top of each eye inside the glasses)
  for (const [cx, cy] of [[320, 240], [418, 240]]) {
    c.beginPath();
    c.moveTo(cx - 34, cy - 3);
    c.bezierCurveTo(cx - 30, cy - 30, cx + 30, cy - 30, cx + 34, cy - 3);
    c.bezierCurveTo(cx + 18, cy - 9, cx - 18, cy - 9, cx - 34, cy - 3);
    c.closePath(); c.fill();
  }
  // erase the polite smile
  c.fillStyle = rgb(skinLower);
  c.beginPath(); c.ellipse(366, 307, 40, 14, 0, 0, Math.PI * 2); c.fill();
  c.restore();

  c.lineCap = "round"; c.lineJoin = "round";
  // lash line along the new lid edge, with a little outer flick
  c.strokeStyle = rgb(lash); c.lineWidth = 4.2;
  for (const [cx, cy, dir] of [[320, 240, -1], [418, 240, 1]]) {
    c.beginPath(); c.moveTo(cx - 33, cy - 3); c.bezierCurveTo(cx - 18, cy - 9.5, cx + 18, cy - 9.5, cx + 33, cy - 3); c.stroke();
    const ox = dir < 0 ? cx - 33 : cx + 33;
    c.beginPath(); c.moveTo(ox, cy - 3); c.lineTo(ox + dir * 7, cy - 8); c.stroke();
  }
  // smirk: one corner lifted
  c.strokeStyle = "rgb(92,52,48)"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(346, 307); c.bezierCurveTo(358, 311, 376, 309, 390, 299); c.stroke();
  c.lineWidth = 2.2; c.beginPath(); c.moveTo(390, 299); c.lineTo(394, 295); c.stroke();
  c.fillStyle = "rgba(196,120,112,0.55)";
  c.beginPath(); c.moveTo(352, 310); c.bezierCurveTo(362, 318, 378, 316, 386, 306); c.bezierCurveTo(376, 312, 362, 313, 352, 310); c.fill();

  // ---------- wand removal ----------
  const handSkin = avg([[121, 497], [124, 505], [128, 512], [119, 490]]);
  const segDist = (x, y, [x1, y1], [x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy)); };
  {
    const w = c.getImageData(0, 0, W, H), wa = w.data;
    for (let y = 320; y < 560; y++) for (let x = 30; x < 200; x++) {
      const i = (y * W + x) * 4;
      if (y < 420 && x < 128) { wa[i + 3] = 0; continue; }           // the star
      const dist = segDist(x, y, [92, 386], [166, 544]);
      if (y < 466) { if (dist <= 11.5) wa[i + 3] = 0; continue; }    // stick + its outline above the hand
      if (dist > 10) continue;
      // inside the fist / at the cuff: replace only the stick's own brown and black pixels
      const r = wa[i], g = wa[i + 1], bb = wa[i + 2];
      const brown = r > 40 && r < 150 && g < 110 && bb < 105 && r >= g;
      if (!brown) continue;
      if (y <= 527) { wa[i] = handSkin[0]; wa[i + 1] = handSkin[1]; wa[i + 2] = handSkin[2]; }
      else { wa[i] = 62; wa[i + 1] = 122; wa[i + 2] = 69; }          // coat green (recoloured to teal below)
    }
    c.putImageData(w, 0, 0);
  }
  // re-draw the top edge of the fist where the stick used to cover it
  c.strokeStyle = "rgb(28,20,20)"; c.lineWidth = 2.6; c.lineCap = "round";
  c.beginPath(); c.moveTo(126, 468); c.bezierCurveTo(132, 462, 142, 462, 150, 467); c.stroke();
  c.lineWidth = 1.8;
  for (const [x1, y1, x2, y2] of [[126, 487, 142, 484], [128, 500, 146, 497], [131, 512, 150, 509]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }

  // ---------- 2. colours + 3. background ----------
  const d = c.getImageData(0, 0, W, H), a = d.data;
  const toHsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const dd = mx - mn; s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn); h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h *= 60; } return [h, s, l]; };
  const fromHsl = (h, s, l) => { const k = (n) => (n + h / 30) % 12, q = s * Math.min(l, 1 - l), f = (n) => l - q * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255]; };

  // background: flood fill from the edges over pixels close to the grey ground
  const at = (x, y) => (y * W + x) * 4;
  const edgeIdx = [at(12, 12), at(W - 13, 12), at(12, H - 13), at(W - 13, H - 13), at(12, H >> 1), at(W - 13, H >> 1)];
  const bg = [0, 1, 2].map((ch) => Math.round(edgeIdx.reduce((t, i) => t + a[i + ch], 0) / edgeIdx.length));
  const dist = (i) => Math.hypot(a[i] - bg[0], a[i + 1] - bg[1], a[i + 2] - bg[2]);
  const seen = new Uint8Array(W * H), q = [];
  for (let x = 0; x < W; x++) { q.push(x, (H - 1) * W + x); }
  for (let y = 0; y < H; y++) { q.push(y * W, y * W + W - 1); }
  let removed = 0;
  while (q.length) {
    const k = q.pop(); if (seen[k]) continue; seen[k] = 1;
    const i = k * 4, dd = dist(i);
    if (dd > 40) continue;
    a[i + 3] = Math.round(255 * Math.max(0, Math.min(1, (dd - 14) / 20)));
    removed++;
    const x = k % W, y = (k / W) | 0;
    if (x > 0) q.push(k - 1); if (x < W - 1) q.push(k + 1); if (y > 0) q.push(k - W); if (y < H - 1) q.push(k + W);
  }

  let coat = 0, star = 0, wing = 0;
  for (let k = 0; k < W * H; k++) {
    const i = k * 4; if (a[i + 3] === 0) continue;
    const x = k % W, y = (k / W) | 0;
    const [h, s, l] = toHsl(a[i], a[i + 1], a[i + 2]);
    const green = h > 75 && h < 170 && s > 0.18 && l > 0.08 && l < 0.85;
    if (green && x < 200 && y < 450) { // the wand star -> dusty rose
      const [r, g, bb] = fromHsl(350, Math.min(0.42, s * 0.75), Math.min(0.62, l * 0.92 + 0.05));
      a[i] = r; a[i + 1] = g; a[i + 2] = bb; star++;
    } else if (green) { // the coat -> Skinevora teal
      const [r, g, bb] = fromHsl(192, Math.min(0.62, s * 1.05), Math.max(0.12, l * 0.82));
      a[i] = r; a[i + 1] = g; a[i + 2] = bb; coat++;
    } else if (seen[k] && a[i + 3] < 255) {
      // soft edge pixels of the removed ground: keep as is
    } else if (s < 0.22 && l > 0.5 && (x < 250 || x > 470) && y < 900) {
      // wing veins: pale on blush would vanish, so tint them a soft teal-grey
      a[i + 3] = 0; // wings removed
      wing++;
    }
  }
  c.putImageData(d, 0, 0);
  return { url: cv.toDataURL("image/png"), W, H, removed, coat, star, wing, bg };
}, dataUrl);
fs.writeFileSync(out, Buffer.from(result.url.split(",")[1], "base64"));
console.log(JSON.stringify({ ...result, url: undefined }));
await b.close();
