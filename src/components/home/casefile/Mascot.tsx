import {
  HAIR_COLOURS,
  LENS_COLOURS,
  MASCOT_DEFAULTS,
  SKIN_TONES,
  type MascotLook,
} from "./mascot.config";

const INK = "#1b1418";
const GOLD = "#e9b949";
const BERRY = "#b3264f";
const BLUSH = "#ff7aa8";

type MascotProps = Partial<MascotLook> & { className?: string; title?: string };

/**
 * Skinevora's mascot. Flat sticker-style SVG, fully driven by mascot.config.ts.
 * Every part is optional so new looks can be added without redrawing her.
 */
const Mascot = ({ className, title = "Skinevora mascot", ...overrides }: MascotProps) => {
  const look = { ...MASCOT_DEFAULTS, ...overrides };
  const skin = SKIN_TONES[look.skin];
  const hair = HAIR_COLOURS[look.hairColour];
  const lens = LENS_COLOURS[look.lens];

  // braid segments: alternate left/right so they read as a plait, not beads
  const braid = (side: -1 | 1) =>
    Array.from({ length: 9 }, (_, i) => ({
      cx: 160 + side * (72 - i * 1.2) + (i % 2 ? 4 : -4),
      cy: 236 + i * 17,
      tilt: i % 2 ? 1 : -1,
    }));

  return (
    <svg viewBox="0 0 320 430" className={className} role="img" aria-label={title}>
      {/* ── hair behind ───────────────────────────────────────── */}
      {look.hair === "bun" && (
        <>
          <circle cx="160" cy="58" r="36" fill={hair} stroke={INK} strokeWidth="3" />
          <path d="M140 42 q14 -10 30 -4" stroke="#fff" strokeOpacity=".25" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      )}
      {look.hair === "open" && (
        <path d="M66 170 C48 262 46 352 66 420 L254 420 C274 352 272 262 254 170 Z" fill={hair} stroke={INK} strokeWidth="3" />
      )}
      <ellipse cx="160" cy="168" rx="98" ry="104" fill={hair} stroke={INK} strokeWidth="3" />

      {/* ── neck + top ────────────────────────────────────────── */}
      <rect x="134" y="240" width="52" height="100" fill={skin.base} stroke={INK} strokeWidth="3" />
      <ellipse cx="160" cy="262" rx="30" ry="12" fill={skin.shade} />
      <path
        d="M36 430 C42 366 84 336 128 322 C142 342 178 342 192 322 C236 336 278 366 284 430 Z"
        fill="#ffffff"
        stroke={INK}
        strokeWidth="3"
      />
      <path d="M128 322 C142 342 178 342 192 322" stroke="#d81b72" strokeWidth="5" fill="none" />

      {/* ── ears + jhumkas ────────────────────────────────────── */}
      <ellipse cx="74" cy="190" rx="12" ry="18" fill={skin.base} stroke={INK} strokeWidth="3" />
      <ellipse cx="246" cy="190" rx="12" ry="18" fill={skin.base} stroke={INK} strokeWidth="3" />
      {look.jhumkas &&
        [70, 250].map((x) => (
          <g key={x}>
            <line x1={x} y1="210" x2={x} y2="226" stroke={GOLD} strokeWidth="2" />
            <path d={`M${x - 10} 238 a10 10 0 0 1 20 0 Z`} fill={GOLD} stroke={INK} strokeWidth="1.5" />
            <circle cx={x - 7} cy="242" r="2" fill={GOLD} />
            <circle cx={x} cy="243" r="2" fill={GOLD} />
            <circle cx={x + 7} cy="242" r="2" fill={GOLD} />
          </g>
        ))}

      {/* ── head ──────────────────────────────────────────────── */}
      <ellipse cx="160" cy="178" rx="86" ry="96" fill={skin.base} stroke={INK} strokeWidth="3" />

      {/* hairline with a centre parting */}
      <path
        d="M72 190 C62 102 108 64 160 64 C212 64 258 102 248 190 C242 150 226 122 168 112 L160 126 L152 112 C94 122 78 150 72 190 Z"
        fill={hair}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M118 84 q24 -12 34 -8" stroke="#fff" strokeOpacity=".22" strokeWidth="5" fill="none" strokeLinecap="round" />
      {look.hair === "bun" && <rect x="134" y="86" width="52" height="9" fill="#d81b72" stroke={INK} strokeWidth="2" />}

      {/* ── face ──────────────────────────────────────────────── */}
      {/* brows */}
      <path d="M98 148 Q122 136 146 146" stroke={hair} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M174 146 Q198 136 222 148" stroke={hair} strokeWidth="6" fill="none" strokeLinecap="round" />
      {look.bindi && <circle cx="160" cy="140" r="4.5" fill="#c2185b" stroke={INK} strokeWidth="1" />}

      {look.sunglasses ? (
        <g>
          <line x1="92" y1="172" x2="74" y2="168" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <line x1="228" y1="172" x2="246" y2="168" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <rect x="90" y="158" width="62" height="46" rx="15" fill={lens} stroke={INK} strokeWidth="5" />
          <rect x="168" y="158" width="62" height="46" rx="15" fill={lens} stroke={INK} strokeWidth="5" />
          <path d="M152 176 Q160 168 168 176" stroke={INK} strokeWidth="5" fill="none" />
          <path d="M102 172 l12 -8 M106 186 l20 -15" stroke="#fff" strokeOpacity=".75" strokeWidth="4" strokeLinecap="round" />
          <path d="M180 172 l12 -8 M184 186 l20 -15" stroke="#fff" strokeOpacity=".75" strokeWidth="4" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {[122, 198].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="182" rx="9" ry="11" fill={INK} />
              <circle cx={x + 3} cy="178" r="3" fill="#fff" />
              <path d={`M${x - 14} 174 Q${x} 164 ${x + 16} 172`} stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}

      {/* nose, cheeks, lips */}
      <path d="M158 206 Q151 225 159 230 Q166 232 171 227" stroke={skin.shade} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {look.nosePin && <circle cx="171" cy="223" r="3.2" fill={GOLD} stroke={INK} strokeWidth="1.2" />}
      <ellipse cx="108" cy="224" rx="16" ry="9" fill={BLUSH} opacity=".35" />
      <ellipse cx="212" cy="224" rx="16" ry="9" fill={BLUSH} opacity=".35" />
      <path
        d="M138 246 Q149 238 160 244 Q171 238 182 246 Q172 262 160 262 Q148 262 138 246 Z"
        fill={BERRY}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M140 247 Q160 251 180 247" stroke={INK} strokeWidth="1.5" fill="none" />
      <ellipse cx="167" cy="254" rx="5" ry="2" fill="#fff" opacity=".7" />

      {/* ── braids hang in front of the shoulders ─────────────── */}
      {look.hair === "braids" &&
        ([-1, 1] as const).map((side) => {
          const segs = braid(side);
          const end = segs[segs.length - 1];
          return (
            <g key={side}>
              {segs.map(({ cx, cy, tilt }) => (
                <g key={cy} transform={`rotate(${tilt * 18} ${cx} ${cy})`}>
                  <ellipse cx={cx} cy={cy} rx="15" ry="11" fill={hair} stroke={INK} strokeWidth="2.5" />
                  <path d={`M${cx - 7} ${cy - 3} q7 -4 13 0`} stroke="#fff" strokeOpacity=".28" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                </g>
              ))}
              <rect x={end.cx - 8} y={end.cy + 8} width="16" height="8" fill="#d81b72" stroke={INK} strokeWidth="2" />
              <path
                d={`M${end.cx - 8} ${end.cy + 16} L${end.cx} ${end.cy + 34} L${end.cx + 8} ${end.cy + 16} Z`}
                fill={hair}
                stroke={INK}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </g>
          );
        })}

      {/* ── headphones on top of everything ───────────────────── */}
      {look.headphones && (
        <g>
          <path d="M60 180 C50 52 270 52 260 180" stroke={INK} strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M60 180 C50 52 270 52 260 180" stroke="#d81b72" strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="40" y="146" width="40" height="72" rx="16" fill={INK} />
          <rect x="70" y="156" width="14" height="52" rx="6" fill="#ff6fb0" stroke={INK} strokeWidth="2" />
          <rect x="240" y="146" width="40" height="72" rx="16" fill={INK} />
          <rect x="236" y="156" width="14" height="52" rx="6" fill="#ff6fb0" stroke={INK} strokeWidth="2" />
          <path d="M50 160 v20" stroke="#fff" strokeOpacity=".3" strokeWidth="4" strokeLinecap="round" />
          <path d="M250 160 v20" stroke="#fff" strokeOpacity=".3" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

export default Mascot;
