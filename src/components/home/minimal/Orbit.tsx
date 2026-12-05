// The homepage's signature shape: a round photo inside a thin ring, with optional
// notes pinned on the arc and a small dot that travels slowly around the ring.
// Travel animation lives in index.css (.m-orbit-travel) and stops for reduced motion.

type OrbitProps = {
  img: string;
  alt: string;
  notes?: string[];      // up to 3, pinned on the right-hand side of the ring
  size?: number;         // ring diameter in px
  className?: string;
};

export function Orbit({ img, alt, notes = [], size = 260, className }: OrbitProps) {
  const c = size / 2;
  const r = c - 12;
  const photo = r * 0.78 * 2;
  const angles = notes.length === 1 ? [0] : notes.length === 2 ? [-30, 30] : [-42, 0, 42];
  const pins = notes.map((_, i) => {
    const a = (angles[i] * Math.PI) / 180;
    return { x: c + r * Math.cos(a), y: c + r * Math.sin(a) };
  });

  return (
    <div className={`relative ${className ?? ""}`} style={{ height: size, width: notes.length ? size + 190 : size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="absolute left-0 top-0" aria-hidden="true">
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--m-line-strong)" strokeWidth="1" />
        {pins.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--m-ink)" />
        ))}
        {/* the travelling dot */}
        <g className="m-orbit-travel" style={{ transformOrigin: `${c}px ${c}px` }}>
          <circle cx={c} cy={c - r} r="5" fill="var(--m-teal)" />
        </g>
      </svg>
      <img
        src={img}
        alt={alt}
        className="absolute rounded-full object-cover"
        style={{ width: photo, height: photo, left: c - photo / 2, top: c - photo / 2 }}
      />
      {pins.map((p, i) => (
        <span
          key={notes[i]}
          className="absolute whitespace-nowrap text-sm font-medium text-[var(--m-ink)]"
          style={{ left: p.x + 14, top: p.y - 10 }}
        >
          {notes[i]}
        </span>
      ))}
    </div>
  );
}
