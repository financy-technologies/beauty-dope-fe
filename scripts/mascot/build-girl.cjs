// Skinevora mascot v3: attitude inspired by a Y2K reference (unimpressed, spiky pigtails, star clips,
// nose ring, heart freckles), drawn from scratch in Skinevora colours. Left-side features are drawn
// once and mirrored for the right side so the face stays symmetric.
const fs = require("fs");
const INK = "#2a2a2d", SKIN = "#f4dacb", TEAL = "#195c6c", ROSE = "#9d4b5a", ROSE_DEEP = "#7a3442", BURST = "#f3e1e6";
const W = 400;

const star = (cx, cy, rOut, rIn, n, rot = -90) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? rIn : rOut, a = ((rot + (i * 180) / n) * Math.PI) / 180;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L") + " Z";
};
// soft burst: star with rounded points (quadratic curves through the inner points)
const softBurst = (cx, cy, rOut, rIn, n) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? rIn : rOut, a = ((-90 + (i * 180) / n) * Math.PI) / 180;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  let d = `M${pts[1][0].toFixed(1)} ${pts[1][1].toFixed(1)}`;
  for (let i = 1; i <= n; i++) {
    const tip = pts[(2 * i) % pts.length], next = pts[(2 * i + 1) % pts.length];
    d += ` Q${tip[0].toFixed(1)} ${tip[1].toFixed(1)} ${next[0].toFixed(1)} ${next[1].toFixed(1)}`;
  }
  return d + " Z";
};

// ---------- left-side parts (mirrored for the right) ----------
const leftSide = `
  <!-- spiky pigtail -->
  <path fill="${INK}" d="M156 132 C140 112 116 92 92 66 C112 98 122 112 128 122 C106 112 82 106 56 104 C86 120 104 130 116 140 C92 146 70 158 50 176 C80 168 102 166 120 166 C108 182 98 198 92 218 C112 196 128 182 144 168 Z"/>
  <path d="M100 86 C112 102 120 112 126 120 M70 112 C92 122 104 128 114 136 M70 168 C90 164 104 164 118 166" stroke="#ffffff" stroke-opacity=".35" stroke-width="2" fill="none"/>
  <!-- teal star clip on the pigtail -->
  <path fill="${TEAL}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" d="${star(140, 128, 17, 7.5, 5, -80)}"/>
  <!-- ear + rose hoop -->
  <path fill="${SKIN}" stroke="${INK}" stroke-width="3" d="M132 232 C116 222 104 236 110 254 C114 266 126 270 136 264"/>
  <path d="M119 242 C116 248 118 254 124 257" stroke="${INK}" stroke-width="2" fill="none"/>
  <circle cx="120" cy="272" r="8.5" stroke="${ROSE}" stroke-width="3.2" fill="none"/>
  <!-- brow: thick, flat, unimpressed -->
  <path fill="${INK}" d="M144 212 C156 202 176 200 192 205 C191 208 189 209 187 209 C172 207 158 209 146 214 Z"/>
  <!-- eye: almond white, big iris half-covered by a heavy lid ("not buying it"), outer flick -->
  <path fill="#ffffff" d="M146 238 C154 228 180 226 192 236 C184 248 156 250 146 238 Z"/>
  <g clip-path="url(#eyeL)">
    <circle cx="170" cy="238" r="11" fill="${INK}"/>
    <path fill="#ffffff" d="${star(165, 236, 4, 1.3, 4, -90)}"/>
  </g>
  <path fill="${INK}" d="M140 234 C150 222 182 220 196 232 L197 237 C184 230 158 230 145 240 C143 238 141 236 140 234 Z"/>
  <path fill="${INK}" d="M140 234 L128 227 L144 238 Z"/>
  <path d="M152 226 L149 219 M161 224 L159 217" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M150 246 C160 251 178 251 188 245" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <!-- blush + heart freckle -->
  <ellipse cx="164" cy="274" rx="16" ry="8.5" fill="${ROSE}" opacity=".32"/>
  <path fill="${INK}" d="M165 272.5 C165 270 162 269.5 161.2 271.6 C160.3 269.5 157.3 270 157.4 272.6 C157.6 275 161.2 277 161.2 277.6 C161.2 277 165 275 165 272.5 Z"/>
`;

const pinsLeft = `  <!-- rose bobby pin on the fringe -->
  <rect x="148" y="160" width="26" height="9" rx="4.5" transform="rotate(-28 161 164)" fill="${ROSE}" stroke="${INK}" stroke-width="2"/>
  <rect x="154" y="162.5" width="14" height="4" rx="2" transform="rotate(-28 161 164)" fill="${SKIN}"/>
`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 380" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <defs><clipPath id="eyeL"><path d="M146 238 C154 228 180 226 192 236 C184 248 156 250 146 238 Z"/></clipPath></defs>
  <!-- soft burst behind her -->
  <path fill="${BURST}" d="${softBurst(200, 214, 182, 118, 8)}"/>
  <!-- back hair (behind the face) -->
  <path fill="${INK}" d="M120 286 C104 216 112 144 164 118 C186 108 214 108 236 118 C288 144 296 216 280 286 C268 294 256 280 254 258 L146 258 C144 280 132 294 120 286 Z"/>
  <!-- face -->
  <path fill="${SKIN}" stroke="${INK}" stroke-width="3.2" d="M128 212 C128 268 158 312 200 322 C242 312 272 268 272 212 C272 168 242 148 200 148 C158 148 128 168 128 212 Z"/>
  ${leftSide}
  <g transform="translate(${W} 0) scale(-1 1)">${leftSide}</g>
  <!-- fringe: curtain bangs from a centre parting, cut over the brows -->
  <path fill="${INK}" d="M200 116 C164 116 134 138 128 180 C127 194 128 206 130 214 C140 206 152 197 163 196 C178 195 191 184 196 166 C198 158 199 148 200 138 C201 148 202 158 204 166 C209 184 222 195 237 196 C248 197 260 206 270 214 C272 206 273 194 272 180 C266 138 236 116 200 116 Z"/>
  <path d="M200 118 L200 136" stroke="${SKIN}" stroke-width="2.4"/>
  <path d="M176 126 C160 136 146 154 140 176 M224 126 C240 136 254 154 260 176" stroke="#ffffff" stroke-opacity=".3" stroke-width="2"/>
  ${pinsLeft}
  <g transform="translate(${W} 0) scale(-1 1)">${pinsLeft}</g>
  <!-- nose + teal septum ring -->
  <path d="M199 256 C196 264 197 269 202 270" stroke="${INK}" stroke-width="2.4"/>
  <path d="M193 274 C194 283 206 283 207 274" stroke="${TEAL}" stroke-width="3"/>
  <!-- pout: small, slightly down-turned, deep rose -->
  <path fill="${ROSE_DEEP}" stroke="${INK}" stroke-width="2" d="M184 296 C190 290 195 289 200 291.5 C205 289 210 290 216 296 C210 302 205 304 200 304 C195 304 190 302 184 296 Z"/>
  <path d="M185 296 C192 298 208 298 215 296" stroke="${INK}" stroke-width="1.6"/>
</svg>`;
fs.writeFileSync(process.argv[2] || "girl3.svg", svg);
console.log("written");
