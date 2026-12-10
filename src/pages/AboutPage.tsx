import type { CSSProperties } from "react";
import { Link } from "react-router";
import { ArrowUpRight, BadgeCheck, Compass, HeartHandshake, Lightbulb, Scale, Sprout, Users } from "lucide-react";
import { Seo } from "@/components/seo/Seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { CtaBand } from "@/components/layout/CtaBand";
import { DivisionIcon } from "@/components/brand/DivisionIcon";
import { SectionHeading } from "@/components/ui/Section";
import { PLACEHOLDER_TEXT, formatLongDate, site } from "@/config/site";
import { divisions, divisionPath } from "@/content/divisions";

const values = [
  { icon: Sprout, title: "Practical impact", text: "We measure our work by whether it is useful to the people and organizations we serve." },
  { icon: Scale, title: "Integrity & accountability", text: "We say what we will do, do what we say, and are honest about what is not yet in place." },
  { icon: Lightbulb, title: "Innovation", text: "We look for better ways to solve problems and adopt technology where it genuinely helps." },
  { icon: Users, title: "Developing people", text: "We invest in skills, because capable people are the foundation of lasting development." },
  { icon: Compass, title: "Long-term thinking", text: "We build for decades, not quarters, in our relationships, systems and structures." },
  { icon: HeartHandshake, title: "Partnership", text: "We work alongside clients, communities and partners rather than simply selling to them." },
];

const connections = [
  {
    title: "Skills feed capability",
    text: "Practical training through KAFT Academy builds the kind of technical talent that technology and technical services depend on.",
  },
  {
    title: "Technology enables enterprise",
    text: "Digital tools and IT support help the businesses we advise operate more efficiently and reach more customers.",
  },
  {
    title: "Infrastructure supports everything",
    text: "Property, construction and connectivity create the physical foundations that people and businesses need to grow.",
  },
];

const outlook = [
  {
    stage: "Foundation",
    place: "Sierra Leone",
    text: "Where KAFT was founded, and where we are building our first operations, relationships and teams.",
  },
  {
    stage: "Growth",
    place: "Across Africa",
    text: "Extending our services, programs and partnerships to markets across the continent.",
  },
  {
    stage: "Reach",
    place: "International",
    text: "Working with global partners, investors and clients who share our view of Africa's potential.",
  },
];

export default function AboutPage() {
  const { company } = site;
  return (
    <>
      <Seo
        title="About KAFT"
        description="KAFT Limited is a diversified technology and development company, founded in Sierra Leone with a global outlook. Learn about our vision, mission, values and divisions."
      />
      <PageHeader
        eyebrow="About KAFT"
        title="A diversified technology and development company."
        intro="African-founded, globally minded, and organized around one idea: technology, skills, enterprise and infrastructure create more opportunity together than apart."
        crumbs={[{ label: "About" }]}
      />

      {/* Who we are */}
      <section className="py-20 lg:py-28" aria-labelledby="who-title">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <SectionHeading eyebrow="Who we are" title={<span id="who-title">Built to create opportunity.</span>} />
          </div>
          <div className="space-y-5 text-[1.05rem] leading-relaxed lg:col-span-7" data-reveal style={{ "--reveal-delay": "100ms" } as CSSProperties}>
            <p className="text-[1.2rem] leading-relaxed text-ink">
              KAFT Limited brings together technology, education, entrepreneurship, real estate and construction under one
              organization.
            </p>
            <p>
              Development rarely depends on one thing. A business needs technology, but also skilled people to run it, advice
              to grow it and a building to operate from. A community needs connectivity, but also training, enterprise and
              infrastructure. KAFT is structured so that each of these can be delivered with care, and connected when it matters.
            </p>
            <p>
              We are founded in Sierra Leone and built with ambitions across Africa and internationally. We are at the start
              of that journey, and we intend to grow it steadily, transparently and in partnership with others.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & mission */}
      <section className="bg-mist py-20 lg:py-24" aria-label="Vision and mission">
        <div className="container-site grid gap-px overflow-hidden rounded-[6px] border border-line bg-line md:grid-cols-2">
          {[
            { label: "Our vision", text: site.vision, accent: "var(--color-gold)" },
            { label: "Our mission", text: site.mission, accent: "var(--color-electric)" },
          ].map((b) => (
            <div key={b.label} className="relative bg-white p-8 lg:p-12" data-reveal>
              <span className="absolute inset-x-0 top-0 h-[3px]" style={{ backgroundColor: b.accent }} aria-hidden="true" />
              <h2 className="eyebrow text-muted">{b.label}</h2>
              <p className="mt-5 font-display text-[1.35rem] font-medium leading-snug text-ink lg:text-[1.6rem]">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="py-20 lg:py-28" aria-labelledby="values-title">
        <div className="container-site">
          <SectionHeading
            align="split"
            eyebrow="What we stand for"
            title={<span id="values-title">The principles behind our work.</span>}
            intro="These values guide how we choose work, how we treat the people we serve and how we grow."
          />
          <ul className="mt-14 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <li key={v.title} className="bg-white p-8" data-reveal style={{ "--reveal-delay": `${(i % 3) * 70}ms` } as CSSProperties}>
                <v.icon className="h-6 w-6 text-electric" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-5 text-lg font-semibold">{v.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Structure */}
      <section className="relative overflow-hidden bg-navy-900 py-20 text-white lg:py-28" aria-labelledby="structure-title">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-site relative grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              tone="dark"
              eyebrow="How we are organized"
              title={<span id="structure-title">One company. Six divisions.</span>}
              intro="Each division has a clear focus. Together, they let KAFT support people and organizations across the full path of development."
            />
            <ul className="mt-10 space-y-6">
              {connections.map((c) => (
                <li key={c.title} className="border-l-2 border-electric/60 pl-5" data-reveal>
                  <h3 className="text-[1.05rem] font-semibold text-white">{c.title}</h3>
                  <p className="mt-1.5 text-[0.93rem] leading-relaxed text-white/60">{c.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <ul className="grid gap-px self-start overflow-hidden rounded-[6px] bg-white/10 sm:grid-cols-2 lg:col-span-7">
            {divisions.map((d) => (
              <li key={d.id}>
                <Link to={divisionPath(d)} className="group flex h-full gap-4 bg-navy-900 p-6 transition-colors hover:bg-navy-800">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-white/5" style={{ color: d.accent }}>
                    <DivisionIcon id={d.id} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="flex items-center gap-1 font-semibold text-white">
                      {d.shortName}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                    </span>
                    <span className="mt-1 block text-[0.88rem] leading-snug text-white/55">{d.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Outlook */}
      <section className="py-20 lg:py-28" aria-labelledby="outlook-title">
        <div className="container-site">
          <SectionHeading
            eyebrow="Our outlook"
            title={<span id="outlook-title">Founded in Sierra Leone. Built for Africa and beyond.</span>}
          />
          <ol className="mt-14 grid gap-6 md:grid-cols-3">
            {outlook.map((o, i) => (
              <li key={o.stage} className="relative rounded-[6px] border border-line p-8" data-reveal style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}>
                <span className="font-mono text-xs text-muted">0{i + 1} · {o.stage}</span>
                <h3 className="mt-4 text-[1.4rem] font-semibold">{o.place}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed">{o.text}</p>
                <span
                  className="absolute bottom-0 left-0 h-[3px]"
                  style={{ width: `${(i + 1) * 33.33}%`, backgroundColor: "var(--color-gold)" }}
                  aria-hidden="true"
                />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Company information & leadership */}
      <section className="border-t border-line bg-mist py-20" aria-labelledby="company-title">
        <div className="container-site grid gap-10 lg:grid-cols-2">
          <div className="rounded-[6px] border border-line bg-white p-8">
            <h2 id="company-title" className="text-xl font-semibold">Company information</h2>
            <dl className="mt-6 divide-y divide-line text-[0.95rem]">
              {[
                ["Legal name", company.legalName],
                ["Company type", company.companyType],
                ["Company number", company.registrationNumber],
                ["Incorporated", `${formatLongDate(company.incorporated)}, Sierra Leone`],
                ["Registered with", company.registry],
                ["Registered office", company.registeredOffice],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-5 gap-4 py-3.5">
                  <dt className="col-span-2 text-muted">{label}</dt>
                  <dd className={value ? "col-span-3 text-ink" : "col-span-3 text-muted"}>{value ?? PLACEHOLDER_TEXT}</dd>
                </div>
              ))}
            </dl>
            <a
              href={company.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-[0.92rem] font-semibold text-royal hover:underline"
            >
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              Verify our registration with the National Investment Board
            </a>
          </div>
          <div className="rounded-[6px] border border-line bg-white p-8">
            <h2 className="text-xl font-semibold">Leadership</h2>
            <div className="mt-6 flex items-center gap-5">
              <span
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[4px] bg-navy-900 font-display text-xl font-semibold text-white"
                aria-hidden="true"
              >
                {company.founder.split(" ").filter((_, i, a) => i === 0 || i === a.length - 1).map((n) => n[0]).join("")}
              </span>
              <div>
                <p className="text-lg font-semibold text-ink">{company.founder}</p>
                <p className="text-[0.95rem] text-muted">Founder</p>
              </div>
            </div>
            <p className="mt-6 text-[0.95rem] leading-relaxed text-muted">
              Profiles of KAFT's division heads will be published here as the team grows.
            </p>
          </div>
        </div>
      </section>

      <CtaBand
        title="Work with KAFT."
        text="Partner with us, join our team as we grow, or talk to us about what you need."
        primary={{ label: "Partner with us", to: "/partnerships" }}
        secondary={{ label: "Careers", to: "/careers" }}
      />
    </>
  );
}
