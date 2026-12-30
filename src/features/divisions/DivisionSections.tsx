import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, Mail } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { departmentEmail } from "@/config/departments";
import { DivisionIcon } from "@/components/brand/DivisionIcon";
import { InquiryForm, type InquiryFormProps } from "@/components/forms/InquiryForm";
import { useDirectory } from "@/content/directory";
import { divisionPath } from "@/content/divisions";
import type { Division } from "@/types/content";

export const tint = (accent: string, pct = 11) => `color-mix(in srgb, ${accent} ${pct}%, white)`;

export function Eyebrow({ accent, children }: { accent: string; children: ReactNode }) {
  return (
    <p className="eyebrow flex items-center gap-3" style={{ color: accent }}>
      <span className="h-px w-8 bg-current" aria-hidden="true" />
      {children}
    </p>
  );
}

export function DivisionOverview({ division, planned = false }: {
  division: Pick<Division, "summary" | "description" | "accent" | "audiences">;
  planned?: boolean;
}) {
  return (
    <section className="py-20 lg:py-28" aria-labelledby="overview-title">
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7" data-reveal>
          <Eyebrow accent={division.accent}>Overview</Eyebrow>
          <h2 id="overview-title" className="mt-5 text-[1.9rem] font-semibold leading-[1.12] sm:text-[2.4rem]">
            {division.summary}
          </h2>
          <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed">{division.description}</p>
        </div>
        <div className="lg:col-span-5" data-reveal style={{ "--reveal-delay": "100ms" } as CSSProperties}>
          <div className="rounded-[6px] border border-line bg-white p-7">
            <h3 className="eyebrow text-muted">{planned ? "Who we aim to serve" : "Who we serve"}</h3>
            <ul className="mt-5 divide-y divide-line">
              {division.audiences.map((a) => (
                <li key={a} className="flex items-center gap-3 py-3 text-[0.95rem] text-ink">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: division.accent }} aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DivisionCapabilities({ division, planned = false }: {
  division: Pick<Division, "accent" | "capabilities">;
  planned?: boolean;
}) {
  return (
    <section className="relative bg-mist py-20 lg:py-28" aria-labelledby="services-title">
      <div className="grid-lines-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-site relative">
        <div className="max-w-2xl" data-reveal>
          <Eyebrow accent={division.accent}>{planned ? "Our plans" : "What we do"}</Eyebrow>
          <h2 id="services-title" className="mt-5 text-[1.9rem] font-semibold leading-[1.12] sm:text-[2.4rem]">
            {planned ? "What we plan to offer" : "Services"}
          </h2>
        </div>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line md:grid-cols-2">
          {division.capabilities.map((c, i) => (
            <li
              key={c.title}
              data-reveal
              style={{ "--reveal-delay": `${(i % 2) * 80}ms` } as CSSProperties}
              className="flex flex-col bg-white p-8 lg:p-10 md:[&:last-child:nth-child(odd)]:col-span-2"
            >
              <span className="font-mono text-xs" style={{ color: division.accent }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-[1.25rem] font-semibold">{c.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed">{c.text}</p>
              <ul className="mt-6 space-y-2.5 border-t border-line pt-6">
                {c.services.map((s) => (
                  <li key={s} className="flex items-start gap-3 text-[0.93rem] text-ink">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: division.accent }} aria-hidden="true" />
                    {s}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DivisionProcess({ division }: { division: Division }) {
  return (
    <section className="bg-navy-900 py-20 text-white lg:py-24" aria-labelledby="process-title">
      <div className="container-site">
        <div data-reveal>
          <Eyebrow accent={division.accent}>How we work</Eyebrow>
          <h2 id="process-title" className="mt-5 text-[1.9rem] font-semibold leading-[1.12] text-white sm:text-[2.4rem]">
            A clear process, from first conversation to result.
          </h2>
        </div>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-[6px] bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {division.process.map((step, i) => (
            <li
              key={step.title}
              data-reveal
              style={{ "--reveal-delay": `${i * 70}ms` } as CSSProperties}
              className="relative bg-navy-900 p-7"
            >
              <span className="absolute inset-x-0 top-0 h-[2px]" style={{ backgroundColor: division.accent, opacity: 0.35 + i * 0.2 }} aria-hidden="true" />
              <span className="font-mono text-xs text-white/40">Step {i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-[0.93rem] leading-relaxed text-white/60">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

interface InquirySectionProps {
  division: Division;
  id: string;
  eyebrow?: string;
  title: string;
  intro: string;
  aside?: ReactNode;
  form: InquiryFormProps;
  /** Change to remount the form with new initial values */
  formKey?: string;
}

export function DivisionInquiry({ division, id, eyebrow = "Inquiries", title, intro, aside, form, formKey }: InquirySectionProps) {
  return (
    <section id={id} className="scroll-mt-24 bg-mist py-20 lg:py-28" aria-labelledby={`${id}-title`}>
      <div className="container-site grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow accent={division.accent}>{eyebrow}</Eyebrow>
          <h2 id={`${id}-title`} className="mt-5 text-[1.8rem] font-semibold leading-tight">{title}</h2>
          <p className="mt-3 leading-relaxed">{intro}</p>
          {aside && <div className="mt-8">{aside}</div>}
        </div>
        <div className="rounded-[6px] border border-line bg-white p-6 shadow-[0_30px_60px_-40px_rgb(7_26_43/0.35)] sm:p-10 lg:col-span-8">
          <InquiryForm key={formKey} defaultDivision={division.id} {...form} />
        </div>
      </div>
    </section>
  );
}

export function AsideNote({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-[6px] border border-line bg-white p-6">
      <h3 className="eyebrow text-muted">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((t) => (
          <li key={t} className="flex gap-3 text-[0.9rem] leading-snug text-ink">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden="true" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RelatedDivisions({ current }: { current: { slug: string } }) {
  const others = useDirectory().filter((d) => d.slug !== current.slug);
  return (
    <section className="border-t border-line py-20" aria-labelledby="related-title">
      <div className="container-site">
        <h2 id="related-title" className="text-[1.5rem] font-semibold">Explore other divisions</h2>
        <ul className="mt-8 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {others.map((d) => (
            <li key={d.id}>
              <Link to={divisionPath(d)} className="group flex h-full flex-col bg-white p-6 transition-colors hover:bg-mist">
                <span className="flex h-10 w-10 items-center justify-center rounded-[4px]" style={{ backgroundColor: tint(d.accent), color: d.accent }}>
                  <DivisionIcon id={d.icon} className="h-5 w-5" />
                </span>
                <span className="mt-5 flex-1 text-[0.95rem] font-semibold text-ink">{d.shortName} · {d.status}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted group-hover:text-royal">
                  Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "Want to know more?" band at the bottom of every division page, with the department's own email. */
export function DivisionContact({ slug, title, accent }: { slug: string; title: string; accent: string }) {
  const { name, email } = departmentEmail(slug);
  return (
    <section className="bg-navy-900 py-16 text-white lg:py-20" aria-labelledby="division-contact-title">
      <div className="container-site grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow flex items-center gap-3" style={{ color: tint(accent, 55) }}>
            <span className="h-px w-8 bg-current" aria-hidden="true" />
            Want to know more?
          </p>
          <h2 id="division-contact-title" className="mt-5 text-[1.8rem] font-semibold leading-tight text-white">
            Contact {name}
          </h2>
          <p className="mt-3 max-w-xl leading-relaxed text-white/75">
            Questions about {title}? Email the team directly and your message goes straight to the people who run it.
          </p>
        </div>
        <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
          <a href={`mailto:${email}`} className={buttonClass({ variant: "gold", size: "lg", className: "max-w-full" })}>
            <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{email}</span>
          </a>
          <Link to="/contact" className="text-sm text-white/70 underline-offset-4 hover:text-white hover:underline">
            Or use our contact form
          </Link>
        </div>
      </div>
    </section>
  );
}
