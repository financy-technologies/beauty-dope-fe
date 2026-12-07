import type { FormulaComparison } from "@/types/formula";

// "How they differ" (7 Dec 2026): the two formulas read side by side. Shared ingredients alone
// do not make a dupe; this shows where the forms, amounts and side effects differ, and the
// saving per ml when both pack sizes are known.

const fmt = (n: number) => `₹${n >= 100 ? Math.round(n).toLocaleString("en-IN") : n.toFixed(1)}`;

function Row({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <tr className="border-b border-[var(--dt-hair)] align-top last:border-b-0">
      <th scope="row" className="py-2.5 pr-4 text-left text-sm font-medium">{label}</th>
      <td className="py-2.5 pr-4 text-sm">{a}</td>
      <td className="py-2.5 text-sm">{b}</td>
    </tr>
  );
}

export default function HowTheyDiffer({ c, originalName, dupeName }: { c: FormulaComparison; originalName: string; dupeName: string }) {
  const p = c.price;
  return (
    <section aria-labelledby="differ-title" className="border-t-[1.5px] border-[var(--dt-ink)] pt-5">
      <p className="text-sm font-semibold text-[var(--dt-cobalt)]">How they differ</p>
      <h2 id="differ-title" className="mt-1 max-w-4xl text-[clamp(1.2rem,2.2vw,1.7rem)] font-medium leading-snug tracking-[-0.015em]">{c.verdict}</h2>

      {p.a && p.b && p.basis === "per-unit" && (
        <p className="mt-3 text-sm text-ink/75">
          Per {p.a.unit}: {fmt(p.a.perUnit)} for the original, {fmt(p.b.perUnit)} for the dupe.
        </p>
      )}
      {p.basis === "pack" && <p className="mt-3 text-sm text-ink/60">Pack sizes are not known for both, so the saving is by pack price, not per ml.</p>}

      {c.sameJobDifferentForm.length > 0 && (
        <div className="mt-6 bg-[var(--dt-band)] px-5 py-4">
          <p className="text-sm font-semibold">Same job, different form</p>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed">
            {c.sameJobDifferentForm.map((d) => (
              <li key={d.family}>
                <b className="font-semibold">{d.a}</b> in the original, <b className="font-semibold">{d.b}</b> in the dupe. <span className="text-ink/75">{d.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse">
          <thead>
            <tr className="border-b-[1.5px] border-[var(--dt-ink)] text-left text-xs">
              <th scope="col" className="w-1/4 pb-2 font-semibold" />
              <th scope="col" className="pb-2 pr-4 font-semibold">{originalName}</th>
              <th scope="col" className="pb-2 font-semibold">{dupeName}</th>
            </tr>
          </thead>
          <tbody>
            {c.canDo.map((r) => (
              <Row key={r.label} label={r.label} a={r.a} b={r.b} />
            ))}
            {(c.onlyInA.length > 0 || c.onlyInB.length > 0) && (
              <Row label="Actives only in one" a={c.onlyInA.join(", ") || "—"} b={c.onlyInB.join(", ") || "—"} />
            )}
            {(c.watchOnlyInA.length > 0 || c.watchOnlyInB.length > 0) && (
              <Row label="Watch for (only in one)" a={c.watchOnlyInA.join("; ") || "—"} b={c.watchOnlyInB.join("; ") || "—"} />
            )}
            {c.attributes.map((r) => (
              <Row key={r.label} label={r.label} a={r.a} b={r.b} />
            ))}
            {c.sun && <Row label="Sun protection" a={c.sun.a} b={c.sun.b} />}
          </tbody>
        </table>
      </div>

      {c.shared.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer select-none font-semibold underline decoration-ink/30 underline-offset-4">How much of each shared active</summary>
          <ul className="mt-2 space-y-2">
            {c.shared.map((s) => (
              <li key={s.label}>
                <b className="font-semibold">{s.label}.</b> <span className="text-ink/75">Original: {s.a} Dupe: {s.b}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
