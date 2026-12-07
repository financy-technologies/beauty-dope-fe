import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// One header for every homepage section (7 Dec 2026). A numbered index in the left rail,
// the heading on the right, and a plain text link instead of a big button, so the page
// reads like one document rather than a stack of template blocks.
export function SectionHead({
  n,
  label,
  title,
  intro,
  link,
  id,
  dark = false,
}: {
  n?: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  link?: { to: string; label: string };
  id?: string;
  dark?: boolean;
}) {
  return (
    <div className={`grid gap-4 border-t-[1.5px] pt-5 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] md:gap-10 ${dark ? "border-white/60" : "border-[var(--dt-ink)]"}`}>
      <p className={`flex gap-3 text-sm font-semibold ${dark ? "text-white" : ""}`}>
        {n && <span className={`tabular-nums ${dark ? "text-[#8ccad6]" : "text-[var(--dt-cobalt)]"}`}>{n}</span>}
        <span>{label}</span>
      </p>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div className="min-w-0">
          <h2 id={id} className={`sv-h2 ${dark ? "text-white" : ""}`}>{title}</h2>
          {intro && <p className={`sv-intro ${dark ? "text-white/75" : ""}`}>{intro}</p>}
        </div>
        {link && <TextLink to={link.to} dark={dark}>{link.label}</TextLink>}
      </div>
    </div>
  );
}

export function TextLink({ to, children, dark = false }: { to: string; children: ReactNode; dark?: boolean }) {
  return (
    <Link
      to={to}
      className={`group inline-flex shrink-0 items-center gap-2 border-b-[1.5px] pb-1 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--dt-cobalt)] ${
        dark ? "border-white text-white hover:border-[#8ccad6] hover:text-[#8ccad6]" : "border-[var(--dt-ink)] hover:border-[var(--dt-cobalt)] hover:text-[var(--dt-cobalt)]"
      }`}
    >
      {children}
      <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  );
}
