import type { ReactNode } from "react";
import type { ActiveFinding, Attribute, Claim, FormulaAnalysis, WatchOut } from "@/types/formula";

// "Our reading of this formula" (7 Dec 2026). Each product judged on its own ingredient list:
// what it can do, what to watch for, how it is formulated, and which label claims are
// certified versus only stated by the brand. Data comes from the backend's src/formula module.

const STRENGTH: Record<string, { word: string; cls: string }> = {
  likely: { word: "Likely", cls: "bg-[var(--dt-cobalt)] text-white" },
  some: { word: "Some effect", cls: "border border-[var(--dt-cobalt)] text-[var(--dt-cobalt)]" },
  unlikely: { word: "Unlikely", cls: "border border-ink/30 text-ink/60" },
};
const SEVERITY: Record<WatchOut["severity"], { word: string; bar: string }> = {
  high: { word: "Important", bar: "bg-[#b42318]" },
  medium: { word: "Worth knowing", bar: "bg-[#b54708]" },
  low: { word: "Minor", bar: "bg-ink/25" },
};
const AMOUNT: Record<ActiveFinding["amount"], string> = {
  high: "A good amount",
  effective: "A useful amount",
  unknown: "Amount not stated",
  low: "A small amount",
  trace: "A trace",
};
const BASIS: Record<string, string> = {
  "label-percent": "printed on the label",
  "brand-states": "the brand's figure",
  "list-position": "from the list order",
  "ingredient-rule": "from the ingredient list",
};

function Block({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="border-t-[1.5px] border-[var(--dt-ink)] pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
        {note && <p className="text-xs text-ink/60">{note}</p>}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Sources({ list }: { list?: { title: string; url: string }[] }) {
  if (!list?.length) return null;
  return (
    <details className="mt-2 text-xs text-ink/60">
      <summary className="cursor-pointer select-none underline decoration-ink/30 underline-offset-2 hover:text-ink">Sources ({list.length})</summary>
      <ul className="mt-1.5 space-y-1">
        {list.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[var(--dt-cobalt)]">
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

function CanDoList({ f }: { f: FormulaAnalysis }) {
  if (!f.canDo.length) return <p className="text-sm text-ink/70">We found nothing in this list with a known effect on the skin beyond the base.</p>;
  return (
    <ul className="divide-y divide-[var(--dt-hair)]">
      {f.canDo.map((c) => (
        <li key={c.concern} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 py-3">
          <span className="text-sm font-semibold">{c.label}</span>
          <span className={`h-fit px-2 py-0.5 text-xs font-semibold ${STRENGTH[c.strength].cls}`}>{STRENGTH[c.strength].word}</span>
          <span className="col-span-2 text-xs leading-relaxed text-ink/70">
            {c.strength === "unlikely" && c.because.length === 1 ? c.because[0] : `From ${c.because.slice(0, 3).join("; ")}`}
          </span>
        </li>
      ))}
    </ul>
  );
}

function WatchList({ f }: { f: FormulaAnalysis }) {
  if (!f.watchOuts.length) return <p className="text-sm text-ink/70">Nothing we flag in this list.</p>;
  return (
    <ul className="space-y-4">
      {f.watchOuts.map((w) => (
        <li key={w.id} className="grid grid-cols-[4px_minmax(0,1fr)] gap-3">
          <span aria-hidden="true" className={`block ${SEVERITY[w.severity].bar}`} />
          <div>
            <p className="text-sm font-semibold">
              <span className="sr-only">{SEVERITY[w.severity].word}: </span>
              {w.title}
            </p>
            {w.who && <p className="text-xs font-medium text-ink/70">Who should care: {w.who}</p>}
            {w.ingredients.length > 0 && <p className="mt-0.5 text-xs text-ink/60">In the list as: {w.ingredients.join(", ")}</p>}
            <details className="mt-1 text-xs text-ink/75">
              <summary className="cursor-pointer select-none underline decoration-ink/30 underline-offset-2 hover:text-ink">Why</summary>
              <p className="mt-1 leading-relaxed">{w.detail}</p>
              <Sources list={w.sources} />
            </details>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ActiveRow({ a }: { a: ActiveFinding }) {
  const [first, ...rest] = a.formNotes;
  return (
    <li className="border-b border-[var(--dt-hair)] py-4 last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-base font-semibold">{a.label}</p>
        <p className="text-xs text-ink/60">No. {a.position} on the list · {a.matched[0]}</p>
      </div>
      <p className="mt-1 text-sm">
        {a.amountBasis === "brand-states" && a.amount === "unknown" ? (
          <b className="font-semibold">The brand's figure.</b>
        ) : (
          <>
            <b className="font-semibold">{AMOUNT[a.amount]}</b> <span className="text-ink/60">({BASIS[a.amountBasis]})</span>.
          </>
        )}{" "}
        {a.amountNote}
      </p>
      {a.percentCaveat && <p className="mt-1 text-sm text-[var(--dt-cobalt)]">{a.percentCaveat}</p>}
      {first && <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{first}</p>}
      {(rest.length > 0 || a.sources.length > 0) && (
        <details className="mt-1 text-xs text-ink/75">
          <summary className="cursor-pointer select-none underline decoration-ink/30 underline-offset-2 hover:text-ink">More on this form</summary>
          <ul className="mt-1 space-y-1 leading-relaxed">
            {rest.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          <Sources list={a.sources} />
        </details>
      )}
    </li>
  );
}

const CLAIM_STATUS: Record<Claim["status"], { word: (c: Claim) => string; cls: string }> = {
  certified: { word: (c) => `Certified${c.certifier ? `: ${c.certifier}` : ""}`, cls: "bg-[var(--dt-cobalt)] text-white" },
  "brand-says": { word: () => "Brand says so, not verified", cls: "border border-ink/40" },
  "not-claimed": { word: () => "Not claimed", cls: "border border-ink/20 text-ink/60" },
};
const ATTR_WORD: Record<Attribute["value"], string> = { yes: "Yes", no: "No", unclear: "Unclear" };

function Labels({ f }: { f: FormulaAnalysis }) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <p className="text-xs font-semibold">What the brand claims, and what we could check</p>
        <ul className="mt-2 divide-y divide-[var(--dt-hair)]">
          {f.claims.map((c) => (
            <li key={c.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold">{c.label}</span>
                <span className={`px-2 py-0.5 text-xs font-semibold ${CLAIM_STATUS[c.status].cls}`}>{CLAIM_STATUS[c.status].word(c)}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink/75">{c.detail}</p>
              {c.sourceUrl && (
                <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs underline underline-offset-2 hover:text-[var(--dt-cobalt)]">
                  See the listing
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-xs font-semibold">Read from the ingredient list</p>
        <dl className="mt-2 divide-y divide-[var(--dt-hair)]">
          {f.attributes.map((a) => (
            <div key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 py-2.5">
              <dt className="text-sm">{a.label}</dt>
              <dd className={`m-0 text-sm font-semibold ${a.value === "yes" ? "text-[var(--dt-cobalt)]" : a.value === "no" ? "" : "text-ink/60"}`}>{ATTR_WORD[a.value]}</dd>
              {a.value !== "yes" && <dd className="col-span-2 m-0 text-xs text-ink/65">{a.detail}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function Sun({ f }: { f: FormulaAnalysis }) {
  const s = f.sun!;
  const cover = s.uvb && s.uva === "broad" ? "UVB and long UVA" : s.uvb ? "UVB, but not long UVA" : s.uva !== "none" ? "UVA only" : "No coverage found";
  return (
    <div>
      <p className="text-sm">
        <b className="font-semibold">Covers: {cover}.</b>
        {s.claimedSpf && <span className="text-ink/70"> The brand claims SPF {s.claimedSpf}{s.claimedPa ? ` PA${s.claimedPa}` : ""}.</span>}
      </p>
      {s.filters.length > 0 && (
        <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
          {s.filters.map((x) => (
            <li key={x.name} className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-[var(--dt-hair)] pb-1.5">
              <span>{x.name}</span>
              <span className="text-xs text-ink/60">{x.kind} · {x.covers.join(", ")}{x.note ? ` · ${x.note.toLowerCase()}` : ""}</span>
            </li>
          ))}
        </ul>
      )}
      <ul className="mt-3 space-y-1 text-xs leading-relaxed text-ink/75">
        {s.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </div>
  );
}

export default function FormulaReading({ f }: { f: FormulaAnalysis }) {
  if (!f.ingredientCount) {
    return (
      <section id="formula" className="scroll-mt-28 py-12">
        <div className="container px-4 md:px-6">
          <h2 className="font-display text-2xl font-semibold">Our reading of this formula</h2>
          <p className="mt-2 text-sm text-ink/70">{f.confidenceNote}</p>
        </div>
      </section>
    );
  }
  const interactions = f.interactions;
  // notes not already shown on an active's own row (traces, rinse-off)
  const short = (l: string) => l.replace(/\s*\(.*\)\s*/g, "");
  const otherNotes = f.formulation.filter((n) => !f.actives.some((a) => n.startsWith(`${short(a.label)}:`) || a.percentCaveat === n));
  return (
    <section id="formula" aria-labelledby="formula-title" className="scroll-mt-28 py-12">
      <div className="container px-4 md:px-6">
        <p className="text-sm font-semibold text-[var(--dt-cobalt)]">Our reading of this formula</p>
        <h2 id="formula-title" className="mt-2 max-w-4xl text-[clamp(1.4rem,2.6vw,2.1rem)] font-medium leading-[1.2] tracking-[-0.02em]">
          {f.summary}
        </h2>
        <p className="mt-3 max-w-3xl text-sm text-ink/65">
          Judged only on the ingredient list, not on what the brand says. {f.confidenceNote}
          {!f.leaveOn && " You rinse this off, so actives have little time to work."}
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <Block title="What it can do" note="From the actives and how much of each is there">
            <CanDoList f={f} />
          </Block>
          <Block title="What to watch for" note="Most important first">
            <WatchList f={f} />
          </Block>
        </div>

        {f.actives.length > 0 && (
          <div className="mt-12">
            <Block title="How it's formulated" note="The form of an ingredient matters as much as the percentage">
              <ul>
                {f.actives.map((a) => (
                  <ActiveRow key={a.id} a={a} />
                ))}
              </ul>
              {otherNotes.length > 0 && (
                <ul className="mt-4 space-y-1.5 bg-[var(--dt-band)] px-5 py-4 text-sm leading-relaxed">
                  {otherNotes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
            </Block>
          </div>
        )}

        {interactions.length > 0 && (
          <div className="mt-12">
            <Block title="In combination" note="Ingredients in this product that affect each other">
              <ul className="space-y-3">
                {interactions.map((i) => (
                  <li key={i.id} className="text-sm">
                    <span className={`mr-2 inline-block px-1.5 py-0.5 text-xs font-semibold ${i.kind === "conflicts" ? "border border-[#b54708] text-[#b54708]" : "bg-[var(--dt-dupe-soft)] text-[var(--dt-cobalt)]"}`}>
                      {i.kind === "conflicts" ? "Adds irritation" : i.kind === "helps" ? "Works together" : "No problem"}
                    </span>
                    <b className="font-semibold">{i.title}.</b> <span className="text-ink/75">{i.detail}</span>
                  </li>
                ))}
              </ul>
            </Block>
          </div>
        )}

        {f.sun && (
          <div className="mt-12">
            <Block title="Sun protection" note="What the filters can cover; SPF itself needs a lab test">
              <Sun f={f} />
            </Block>
          </div>
        )}

        <div className="mt-12">
          <Block title="Labels and certifications" note="Vegan, cruelty-free, Ayurvedic, organic">
            <Labels f={f} />
          </Block>
        </div>
      </div>
    </section>
  );
}
