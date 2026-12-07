import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/integrations/api/client";
import { activeLabel, fallbackImg, nameWithoutBrand, price } from "./format";
import { ingredientList, perUnit, type FamousProduct } from "./Famous";
import { SectionHead, TextLink } from "./SectionHead";

// "How we read a product" (7 Dec 2026). The page's centrepiece: a real ingredient list, printed
// the way it appears on the pack and marked up (first five in black, actives in cobalt), next to
// the five answers we give for every product. Data is live from the product database.
const EXAMPLE_ID = "a5a1620c-0e99-4bb2-bff7-dd64b0574781"; // CeraVe Blemish Control Gel

const SKIN_TYPES = ["normal", "oily", "combination", "dry", "sensitive"];
const none = (v?: boolean) => (v ? "Yes" : "None");
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function AnnotatedLabel({ p }: { p: FamousProduct }) {
  const actives = new Set(p.ingredientBreakdown?.actives ?? []);
  const tokens = p.parsedIngredients?.length
    ? [...p.parsedIngredients].sort((a, b) => a.position - b.position).map((t) => ({ name: t.cleanName, key: t.canonicalName ?? slug(t.cleanName) }))
    : ingredientList(p).map((n) => ({ name: n, key: slug(n) }));

  return (
    <div>
      <Link to={`/product/${p.id}`} className="group flex items-center gap-4">
        <img src={p.imageUrl || "/placeholder.svg"} onError={fallbackImg} alt="" width={64} height={64} loading="lazy" className="h-16 w-14 shrink-0 object-contain mix-blend-multiply" />
        <span className="min-w-0">
          <span className="block text-xs font-medium text-ink/70">{p.brand} · {price(p)}{p.size ? ` · ${p.size}` : ""}</span>
          <span className="block line-clamp-1 text-base font-semibold group-hover:underline group-hover:underline-offset-4">{nameWithoutBrand(p.brand, p.name)}</span>
        </span>
      </Link>

      <p className="mt-6 border-t-[1.5px] border-[var(--dt-ink)] pt-5 text-xs font-semibold">Ingredients, as printed on the pack</p>
      <p className="mt-3 text-[clamp(1.15rem,1.8vw,1.5rem)] leading-[1.55] tracking-[-0.01em]">
        {tokens.map((t, i) => {
          const isActive = actives.has(t.key);
          const cls = isActive
            ? "font-semibold text-[var(--dt-cobalt)] underline decoration-[var(--dt-cobalt)] decoration-2 underline-offset-[5px]"
            : i < 5
              ? "font-semibold text-[var(--dt-ink)]"
              : "text-ink/45";
          return (
            <span key={`${t.key}-${i}`}>
              <span className={cls}>{t.name}</span>
              {i < tokens.length - 1 && <span className="text-ink/45">, </span>}
            </span>
          );
        })}
      </p>

      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink/80">
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 bg-[var(--dt-ink)]" /> First five: most of the formula</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 bg-[var(--dt-cobalt)]" /> Actives: the ones that do the work</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 bg-ink/25" /> The base that carries them</li>
      </ul>
    </div>
  );
}

function Answer({ label, note, children }: { label: string; note: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-[var(--dt-hair)] py-4 last:border-b-0">
      <dt className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-xs text-ink/60">{note}</span>
      </dt>
      <dd className="m-0 mt-1.5 text-sm leading-relaxed text-[#2b2b29]">{children}</dd>
    </div>
  );
}

function Answers({ p }: { p: FamousProduct }) {
  const b = p.ingredientBreakdown ?? {};
  const all = ingredientList(p);
  const actives = (b.actives ?? []).map(activeLabel);
  const groups = [
    [b.actives?.length, "actives"],
    [b.humectants?.length, "humectants"],
    [b.emollients?.length, "emollients"],
    [b.preservatives?.length, "preservatives"],
  ].filter(([n]) => n) as [number, string][];
  const scores = SKIN_TYPES.filter((t) => b.avgSkinTypeScores?.[t] != null).map((t) => [t, b.avgSkinTypeScores![t]] as const);
  const unit = perUnit(p);

  return (
    <div className="bg-[var(--dt-band)] px-6 py-4 md:px-8">
      <dl>
        <Answer label="What it’s made of" note="Sorted by job">
          {all.length} ingredients{groups.length ? `: ${groups.map(([n, g]) => `${n} ${g}`).join(", ")}` : ""}.
          {actives.length > 0 && <span className="block text-ink/70">Actives: {actives.join(", ")}</span>}
        </Answer>
        {b.activesInTopFive != null && actives.length > 0 && (
          <Answer label="Where the actives sit" note="Earlier on the list means more of it">
            {b.activesInTopFive} of {actives.length} actives are in the first five
          </Answer>
        )}
        <Answer label="What to watch for" note="Flagged plainly">
          Fragrance: {none(b.hasFragrance)} · Alcohol: {none(b.hasAlcohol)} · Parabens: {none(b.hasParaben)} · Pore-clogging: {b.comedogenicCount ? b.comedogenicCount : "None"}
        </Answer>
        {scores.length > 0 && (
          <Answer label="Who it suits" note="Score out of 100, from the formula">
            <span className="mt-1 grid gap-1.5">
              {scores.map(([t, v]) => (
                <span key={t} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3 text-xs">
                  <span className="capitalize">{t}</span>
                  <span className="h-1.5 bg-white" aria-hidden="true"><span className="block h-full bg-[var(--dt-cobalt)]" style={{ width: `${Math.max(0, Math.min(100, v))}%` }} /></span>
                  <span className="text-right tabular-nums">{v}</span>
                </span>
              ))}
            </span>
          </Answer>
        )}
        {unit && (
          <Answer label="What you really pay" note="So pack sizes compare fairly">
            {unit}
          </Answer>
        )}
      </dl>
    </div>
  );
}

const HowWeRead = () => {
  const { data } = useQuery({
    queryKey: ["famous-product", EXAMPLE_ID],
    queryFn: () => api.get<FamousProduct>(`/products/${EXAMPLE_ID}`),
    staleTime: 1000 * 60 * 30,
  });

  return (
    <section id="how-we-read" aria-labelledby="how-we-read-title" className="sv-section mx-auto max-w-[88rem] scroll-mt-24 px-4 md:px-10">
      <SectionHead
        label="How we read a product"
        id="how-we-read-title"
        title="Every label, explained the same way."
        intro="Search any product and we start where you should: the ingredient list. Here is one, marked up."
        link={data?.id ? { to: `/product/${data.id}`, label: "See the full breakdown" } : undefined}
      />

      <div className="sv-content grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
        <div aria-hidden="true" className="hidden md:block" />
        {data?.id ? (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
            <AnnotatedLabel p={data} />
            <Answers p={data} />
          </div>
        ) : (
          <div aria-hidden="true" className="min-h-[28rem] bg-[var(--dt-band)]" />
        )}
      </div>
    </section>
  );
};

export default HowWeRead;
