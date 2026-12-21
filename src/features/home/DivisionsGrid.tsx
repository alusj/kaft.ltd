import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { DivisionIcon } from "@/components/brand/DivisionIcon";
import { SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { useDirectory } from "@/content/directory";
import { divisionPath } from "@/content/divisions";

export function DivisionsGrid() {
  return (
    <section className="relative bg-mist py-24 lg:py-32" aria-labelledby="divisions-title">
      <div className="grid-lines-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-site relative">
        <SectionHeading
          align="split"
          eyebrow="Our Divisions"
          title={<span id="divisions-title">Our work today and where we’re going.</span>}
          intro="Our active divisions provide services today. The others reflect our plans for the years ahead."
          action={
            <ButtonLink to="/divisions" variant="secondary">
              View all divisions <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          }
        />

        <ul className="mt-16 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
          {useDirectory().map((d, i) => (
            <li key={d.id} data-reveal style={{ "--reveal-delay": `${(i % 3) * 80}ms` } as React.CSSProperties}>
              <Link
                to={divisionPath(d)}
                className="group relative flex h-full flex-col bg-white p-8 transition-colors duration-300 hover:bg-[#fbfcfd] lg:p-10"
              >
                <span
                  className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-x-100"
                  style={{ backgroundColor: d.accent }}
                  aria-hidden="true"
                />
                <div className="flex items-start justify-between">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-[4px] transition-colors duration-300"
                    style={{ backgroundColor: `color-mix(in srgb, ${d.accent} 11%, white)`, color: d.accent }}
                  >
                    <DivisionIcon id={d.icon} className="h-6 w-6" />
                  </span>
                  <span className="font-mono text-xs text-muted">{d.status}</span>
                </div>
                <h3 className="mt-8 text-[1.3rem] font-semibold leading-snug">{d.name}</h3>
                <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed">{d.summary}</p>
                <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors group-hover:text-royal">
                  {d.status==="Active"?"Explore division":"View plans"}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
