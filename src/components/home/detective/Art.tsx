// Decorative pieces for the "pop detective" homepage: the two mascot looks,
// chrome blobs, the pink sparkle star and the heart tile. Pure SVG so they stay
// crisp and cost nothing to load.
import { useId } from "react";

export const SKIN = {
  peach:    { light: "#ffe6d8", base: "#f6c7b0", shade: "#e3a98e" },
  wheatish: { light: "#f3caa6", base: "#dca27a", shade: "#c0855d" },
  golden:   { light: "#e0aa80", base: "#c4885b", shade: "#a66d43" },
  dusky:    { light: "#b98058", base: "#9c6542", shade: "#7f4e2f" },
} as const;
export type Skin = keyof typeof SKIN;

/* ── Mascot ─────────────────────────────────────────────────────────────────── */
type MascotProps = { variant?: "blonde" | "noir"; skin?: Skin; className?: string };

export function Mascot({ variant = "blonde", skin = "peach", className }: MascotProps) {
  const id = useId().replace(/:/g, "");
  const s = SKIN[skin];
  const noir = variant === "noir";
  const hairA = noir ? "#3b3540" : "#fff4da";
  const hairB = noir ? "#0d0b10" : "#e2c48e";

  const braid = (side: -1 | 1) =>
    Array.from({ length: 8 }, (_, i) => ({ cx: 150 + side * (84 - i * 2), cy: 214 + i * 19, r: 15 - i * 0.6 }));

  return (
    <svg viewBox="0 0 300 356" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`sk${id}`} cx="45%" cy="38%" r="70%">
          <stop offset="0" stopColor={s.light} />
          <stop offset=".65" stopColor={s.base} />
          <stop offset="1" stopColor={s.shade} />
        </radialGradient>
        <linearGradient id={`hr${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={hairA} />
          <stop offset="1" stopColor={hairB} />
        </linearGradient>
        <radialGradient id={`bd${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor={hairA} />
          <stop offset="1" stopColor={hairB} />
        </radialGradient>
        <linearGradient id={`gl${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={noir ? "#ff9fd0" : "#4a4a52"} />
          <stop offset="1" stopColor={noir ? "#e2489b" : "#050507"} />
        </linearGradient>
        <linearGradient id={`hp${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a4950" />
          <stop offset="1" stopColor="#060608" />
        </linearGradient>
        <linearGradient id={`lp${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff8cc4" />
          <stop offset="1" stopColor="#d6337f" />
        </linearGradient>
        <radialGradient id={`fl${id}`} cx="50%" cy="30%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe3ee" />
        </radialGradient>
      </defs>

      {/* hair mass behind */}
      <ellipse cx="150" cy="150" rx="94" ry="100" fill={`url(#hr${id})`} />

      {/* braids / curls */}
      {noir
        ? ([-1, 1] as const).map((side) => (
            <path
              key={side}
              d={Array.from({ length: 10 }, (_, i) => {
                const x = 150 + side * (80 - i);
                const y = 205 + i * 15;
                return `M${x - 12} ${y} q12 -14 24 0 q-12 14 -24 0`;
              }).join(" ")}
              fill="none"
              stroke="#121016"
              strokeWidth="7"
              strokeLinecap="round"
            />
          ))
        : ([-1, 1] as const).map((side) => (
            <g key={side}>
              {braid(side).map(({ cx, cy, r }) => (
                <g key={cy}>
                  <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.78} fill={`url(#bd${id})`} />
                  <ellipse cx={cx - r * 0.3} cy={cy - r * 0.35} rx={r * 0.4} ry={r * 0.18} fill="#fff" opacity=".7" />
                </g>
              ))}
            </g>
          ))}

      {/* fluffy top */}
      {!noir && (
        <g>
          {[40, 70, 100, 130, 160, 190, 220, 250].map((x, i) => (
            <circle key={x} cx={x + 5} cy={i % 2 ? 300 : 292} r="30" fill={`url(#fl${id})`} />
          ))}
          {[60, 100, 140, 180, 220].map((x) => (
            <circle key={x} cx={x + 20} cy="324" r="30" fill={`url(#fl${id})`} />
          ))}
        </g>
      )}
      {noir && <path d="M52 360 C62 302 106 280 150 280 C194 280 238 302 248 360 Z" fill="#1a1720" />}

      {/* neck + head */}
      <rect x="128" y="226" width="44" height="64" rx="18" fill={`url(#sk${id})`} />
      <ellipse cx="150" cy="160" rx="80" ry="90" fill={`url(#sk${id})`} />

      {/* hair cap */}
      {noir ? (
        <path d="M70 160 C62 80 104 54 150 54 C196 54 238 80 230 160 C226 140 224 128 216 120 L84 120 C76 128 74 140 70 160 Z" fill={`url(#hr${id})`} />
      ) : (
        <>
          <path d="M70 170 C60 92 104 60 150 60 C196 60 240 92 230 170 C222 128 196 104 154 98 L150 108 L146 98 C104 104 78 128 70 170 Z" fill={`url(#hr${id})`} />
          <path d="M150 62 L150 106" stroke="#c8a36a" strokeWidth="2" />
        </>
      )}

      {/* blush, nose, lips */}
      <ellipse cx="104" cy="208" rx="18" ry="10" fill="#ff8fb8" opacity=".35" />
      <ellipse cx="196" cy="208" rx="18" ry="10" fill="#ff8fb8" opacity=".35" />
      <path d="M146 196 Q150 212 156 210" stroke={s.shade} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M128 228 Q139 220 150 226 Q161 220 172 228 Q162 246 150 246 Q138 246 128 228 Z" fill={`url(#lp${id})`} />
      <ellipse cx="156" cy="236" rx="7" ry="3" fill="#fff" opacity=".75" />

      {/* sunglasses */}
      <g>
        <path d="M78 152 Q80 140 96 140 L140 142 Q146 143 146 152 L144 170 Q140 186 118 186 Q86 186 80 172 Z" fill={`url(#gl${id})`} />
        <path d="M222 152 Q220 140 204 140 L160 142 Q154 143 154 152 L156 170 Q160 186 182 186 Q214 186 220 172 Z" fill={`url(#gl${id})`} />
        <path d="M144 150 Q150 144 156 150" stroke="#0b0b0d" strokeWidth="5" fill="none" />
        <path d="M92 150 l16 -6 M96 166 l28 -14" stroke="#fff" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" />
        <path d="M170 150 l16 -6 M174 166 l28 -14" stroke="#fff" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* headphones */}
      <path d="M62 170 C52 40 248 40 238 170" stroke={`url(#hp${id})`} strokeWidth="16" fill="none" strokeLinecap="round" />
      <path d="M70 120 C80 70 120 52 150 50" stroke="#fff" strokeOpacity=".25" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="62" cy="172" rx="22" ry="36" fill={`url(#hp${id})`} />
      <ellipse cx="238" cy="172" rx="22" ry="36" fill={`url(#hp${id})`} />
      <ellipse cx="55" cy="160" rx="6" ry="14" fill="#fff" opacity=".22" />
      <ellipse cx="231" cy="160" rx="6" ry="14" fill="#fff" opacity=".22" />
    </svg>
  );
}

/* ── Serum dropper bottle (glossy pink glass, black bulb) ───────────────────── */
export function Dropper({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 80 170" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f58cc3" />
          <stop offset=".45" stopColor="#ffc9e4" />
          <stop offset="1" stopColor="#d9408f" />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3640" />
          <stop offset=".4" stopColor="#6b6672" />
          <stop offset="1" stopColor="#141218" />
        </linearGradient>
        <linearGradient id={`l${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe08a" stopOpacity=".9" />
          <stop offset="1" stopColor="#f2a93b" stopOpacity=".95" />
        </linearGradient>
      </defs>
      {/* bulb + collar */}
      <rect x="27" y="2" width="26" height="40" rx="13" fill={`url(#b${id})`} />
      <rect x="20" y="38" width="40" height="16" rx="4" fill={`url(#b${id})`} />
      {/* glass body */}
      <rect x="10" y="52" width="60" height="112" rx="16" fill={`url(#g${id})`} />
      {/* serum level */}
      <rect x="14" y="98" width="52" height="62" rx="12" fill={`url(#l${id})`} />
      {/* label */}
      <rect x="18" y="108" width="44" height="30" rx="4" fill="#fff" opacity=".92" />
      <rect x="24" y="116" width="32" height="4" rx="2" fill="#d9408f" />
      <rect x="24" y="125" width="22" height="3" rx="1.5" fill="#141218" opacity=".5" />
      {/* gloss */}
      <rect x="17" y="58" width="7" height="96" rx="3.5" fill="#fff" opacity=".55" />
      <rect x="33" y="8" width="5" height="22" rx="2.5" fill="#fff" opacity=".35" />
    </svg>
  );
}

/* ── Chrome / frosted heart ─────────────────────────────────────────────────── */
export function GlassHeart({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 90" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset="1" stopColor="#cfd8ea" stopOpacity=".7" />
        </linearGradient>
      </defs>
      <path d="M50 84 C10 58 2 38 8 22 C16 2 42 4 50 22 C58 4 84 2 92 22 C98 38 90 58 50 84 Z" fill={`url(#h${id})`} />
      <ellipse cx="28" cy="24" rx="10" ry="5" transform="rotate(-30 28 24)" fill="#fff" />
    </svg>
  );
}

/* ── Pink four-point star ───────────────────────────────────────────────────── */
export function PinkStar({ className, mono }: { className?: string; mono?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`s${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor={mono ? "#5a5560" : "#ffc2e2"} />
          <stop offset=".5" stopColor={mono ? "#1d1a21" : "#f04d9f"} />
          <stop offset="1" stopColor={mono ? "#000000" : "#c4167a"} />
        </radialGradient>
      </defs>
      <path d="M50 0 C55 35 65 45 100 50 C65 55 55 65 50 100 C45 65 35 55 0 50 C35 45 45 35 50 0 Z" fill={`url(#s${id})`} />
    </svg>
  );
}

/* ── Pink heart tile ────────────────────────────────────────────────────────── */
export function HeartTile({ className }: { className?: string }) {
  return (
    <span className={`grid place-items-center rounded-none bg-gradient-to-b from-[#f36db3] to-[#dc3c8e] shadow-[0_10px_24px_-8px_rgba(220,60,142,.6),inset_0_2px_0_rgba(255,255,255,.45)] ${className ?? ""}`}>
      <svg viewBox="0 0 100 90" className="w-1/2" aria-hidden="true">
        <path d="M50 84 C10 58 2 38 8 22 C16 2 42 4 50 22 C58 4 84 2 92 22 C98 38 90 58 50 84 Z" fill="#fff" />
      </svg>
    </span>
  );
}

/* ── Puffy 3D word ──────────────────────────────────────────────────────────── */
export function Puffy({ children, dark, className }: { children: string; dark?: boolean; className?: string }) {
  return (
    <span data-text={children} className={`dt-puffy ${dark ? "dt-puffy-dark" : ""} ${className ?? ""}`}>
      {children}
    </span>
  );
}

/* Section label: a small sans label above playful headings (e.g. "Beauty myths" above
   "the label says… busted."). Styles: .dt-section-label in index.css. */
export function ScriptLabel({ children }: { children: string }) {
  return <p className="dt-section-label">{children}</p>;
}
