import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight } from "lucide-react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  accent?: string;
  crumbs?: { label: string; to?: string }[];
  children?: ReactNode;
}

/** Dark title band used at the top of every inner page. */
export function PageHeader({ eyebrow, title, intro, accent = "var(--color-electric)", crumbs = [], children }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-navy-900 pb-16 pt-32 text-white lg:pb-20 lg:pt-40">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-[3px]" style={{ backgroundColor: accent }} aria-hidden="true" />
      <div className="container-site relative">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-[0.8rem] text-white/50">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                {c.to ? <Link to={c.to} className="hover:text-white">{c.label}</Link> : <span aria-current="page" className="text-white/80">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <p className="eyebrow mt-10" style={{ color: accent }}>{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl text-[2.3rem] font-semibold leading-[1.06] text-white sm:text-[3rem] lg:text-[3.6rem]">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-white/70">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
