// Pixel-art sprites for the homepage pixel theme, drawn from character grids.
// Each sprite is an SVG of crisp squares, so it scales without blurring.
import type { ReactElement } from "react";

type Palette = Record<string, string>;

const INK = "#3a1f3d";
const PINK = "#ff4fa3";
const PINK_SOFT = "#ffc4e1";
const PINK_PALE = "#ffe6f2";

/** Render a grid of characters as crisp pixels. "." (or any char missing from the palette) is transparent. */
export function PixelArt({
  rows,
  palette,
  className = "",
  title,
}: {
  rows: string[];
  palette: Palette;
  className?: string;
  title?: string;
}) {
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  const rects: ReactElement[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) run++;
      if (palette[ch]) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={run} height={1} fill={palette[ch]} />);
      x += run;
    }
  });
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {rects}
    </svg>
  );
}

// ─── Sprites ───────────────────────────────────────────────────────────────────
/** Dupey — the Skinevora ghost. Original 16×16 design. */
const GHOST = [
  ".....XXXXXX.....",
  "...XXWWWWWWXX...",
  "..XWWWWWWWWWWX..",
  ".XWWWWWWWWWWWWX.",
  ".XWWWWWWWWWWWSX.",
  "XWWWBBBWWBBBWWSX",
  "XWWWBHBWWBHBWWSX",
  "XWWWBBBWWBBBWWSX",
  "XWPPWWWWWWWWPPSX",
  "XWWWWWWMMWWWWWSX",
  "XWWWWWWWWWWWWWSX",
  "XWWWWWWWWWWWWWSX",
  "XWWWWWWWWWWWWSSX",
  "XWWWXXWWWWXXWSSX",
  "XWWX..XWWX..XSSX",
  ".XX....XX....XX.",
];
export const Ghost = ({ className = "" }: { className?: string }) => (
  <PixelArt
    rows={GHOST}
    className={className}
    title="Dupey, the Skinevora ghost"
    palette={{ X: INK, W: "#ffffff", S: PINK_PALE, B: INK, H: "#ffffff", P: "#ff9ccd", M: "#e0338a" }}
  />
);

export const Heart = ({ className = "", color = PINK }: { className?: string; color?: string }) => (
  <PixelArt
    rows={[".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."]}
    palette={{ X: color }}
    className={className}
  />
);

export const Sparkle = ({ className = "", color = PINK }: { className?: string; color?: string }) => (
  <PixelArt rows={["..X..", "..X..", "XXXXX", "..X..", "..X.."]} palette={{ X: color }} className={className} />
);

export const Tree = ({ className = "" }: { className?: string }) => (
  <PixelArt
    rows={[
      "...PPP...",
      "..PPLPP..",
      ".PPPPLPP.",
      "PPLPPPPPP",
      "PPPPPPLPP",
      "PLPPPPPPP",
      ".PPPPPPP.",
      "..PPPPP..",
      "....T....",
      "....T....",
      "...TTT...",
    ]}
    palette={{ P: PINK, L: PINK_SOFT, T: INK }}
    className={className}
  />
);

export const Flag = ({ className = "" }: { className?: string }) => (
  <PixelArt
    rows={["X......", "XPPPP..", "XPPPPPP", "XPPPP..", "X......", "X......", "X......", "X......", "XX....."]}
    palette={{ X: INK, P: PINK }}
    className={className}
  />
);

export const Hill = ({ className = "" }: { className?: string }) => (
  <PixelArt
    rows={[
      "......GGGGGG........",
      "....GGGGGGGGGG......",
      "..GGGGGGGGGGGGGG....",
      "GGGGGGGGGGGGGGGGGG..",
      "GGGGGGGGGGGGGGGGGGGG",
    ]}
    palette={{ G: PINK_SOFT }}
    className={className}
  />
);

export const Cloud = ({ className = "" }: { className?: string }) => (
  <PixelArt
    rows={["....WWWW....", "..WWWWWWWW..", ".WWWWWWWWWWW", "WWWWWWWWWWWW", ".WWWWWWWWWW."]}
    palette={{ W: "#efe7f2" }}
    className={className}
  />
);

/** Speech bubble with a heart inside */
export const Bubble = ({ className = "" }: { className?: string }) => (
  <PixelArt
    rows={["XXXXXXXXX", "XWWWWWWWX", "XWPPWPPWX", "XWPPPPPWX", "XWWPPPWWX", "XWWWPWWWX", "XXXXXXXXX", ".XX......", ".X......."]}
    palette={{ X: PINK, W: "#ffffff", P: PINK }}
    className={className}
  />
);

/** Jagged pixel edge, used where white meets the pink band */
export function PixelEdge({ className = "", color = PINK, flip = false }: { className?: string; color?: string; flip?: boolean }) {
  const heights = [2, 3, 2, 1, 2, 3, 4, 3, 2, 2, 1, 2, 3, 2, 3, 4, 4, 3, 2, 1, 1, 2, 3, 3, 2, 3, 4, 3, 2, 2, 3, 2, 1, 2, 2, 3, 4, 3, 3, 2];
  const cols = [...heights, ...heights];
  return (
    <svg
      viewBox={`0 0 ${cols.length} 4`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      className={className}
      style={flip ? { transform: "scaleY(-1)" } : undefined}
      aria-hidden="true"
    >
      {cols.map((h, i) => (
        <rect key={i} x={i} y={4 - h} width={1.02} height={h} fill={color} />
      ))}
    </svg>
  );
}

export const PIXEL_COLORS = { INK, PINK, PINK_SOFT, PINK_PALE };
