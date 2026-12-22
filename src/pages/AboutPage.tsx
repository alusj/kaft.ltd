import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  Compass,
  HeartHandshake,
  HeartPulse,
  Layers,
  Lightbulb,
  Scale,
  Sprout,
  Users,
} from "lucide-react";
import { Seo } from "@/components/seo/Seo";
import { CtaBand } from "@/components/layout/CtaBand";
import { DivisionIcon } from "@/components/brand/DivisionIcon";
import { PLACEHOLDER_TEXT, formatLongDate, site } from "@/config/site";
import { useDirectory } from "@/content/directory";
import { divisionPath, divisions } from "@/content/divisions";
import { getPlan } from "@/content/divisionPlans";
import { Team } from "@/features/home/Team";
import { AboutHero } from "@/features/about/AboutHero";
import { useReadingProgress, useScrollSpy } from "@/features/about/useAboutScroll";
import { cn } from "@/lib/utils";

const sections = [
  { id: "introduction", label: "Introduction" },
  { id: "vision", label: "Vision & mission" },
  { id: "what-we-do", label: "What we do" },
  { id: "health", label: "Health" },
  { id: "values", label: "Values" },
  { id: "how-we-grow", label: "How we grow" },
  { id: "company", label: "Company details" },
  { id: "team", label: "Team" },
];

const values = [
  {
    icon: Sprout,
    title: "Practical impact",
    text: "We measure our work by whether it is useful to the people and organizations we serve.",
  },
  {
    icon: Scale,
    title: "Integrity & accountability",
    text: "We say what we will do, do what we say, and are honest about what is not yet in place.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    text: "We look for better ways to solve problems and adopt technology where it genuinely helps.",
  },
  {
    icon: Users,
    title: "Developing people",
    text: "We invest in skills, because capable people are the foundation of lasting development.",
  },
  {
    icon: Compass,
    title: "Long-term thinking",
    text: "We build for decades, not quarters, in our relationships, systems and structures.",
  },
  {
    icon: HeartHandshake,
    title: "Partnership",
    text: "We work alongside clients, communities and partners rather than simply selling to them.",
  },
];

const principles = [
  {
    title: "Build local expertise",
    text: "Give young people opportunities to practise a skill, receive feedback and eventually mentor others.",
  },
  {
    title: "Connect the professions",
    text: "Bring engineers, educators and business specialists together, then expand into property, construction, health and legal services with qualified professionals.",
  },
  {
    title: "Grow responsibly",
    text: "Open each division only when the people, partnerships and professional safeguards are in place to serve clients well.",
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
    text: "We aim to adapt what works in Sierra Leone with partners who understand the needs of each new market.",
  },
  {
    stage: "Reach",
    place: "International",
    text: "We hope to connect local teams with international mentors, clients and investors while keeping expertise and decision-making close to the communities we serve.",
  },
];

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

const arrow =
  "h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5";

function Eyebrow({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <p className="eyebrow flex items-center gap-3 text-royal" style={color ? { color } : undefined}>
      <span className="h-px w-8 bg-current" aria-hidden="true" />
      {children}
    </p>
  );
}

function Block({
  id,
  eyebrow,
  title,
  intro,
  children,
  className,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("about-anchor py-16 lg:py-20", className)}>
      <div data-reveal className="max-w-3xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 id={`${id}-title`} className="mt-5 text-[1.9rem] font-semibold leading-[1.1] sm:text-[2.4rem] lg:text-[2.7rem]">
          {title}
        </h2>
        {intro && <p className="mt-5 text-[1.05rem] leading-relaxed">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

/** Sticky contents list on wide screens. */
function SideNav({ active }: { active: string }) {
  const index = Math.max(0, sections.findIndex((s) => s.id === active));
  return (
    <nav aria-label="On this page" className="sticky top-28 pt-20">
      <p className="eyebrow text-muted">On this page</p>
      <div className="relative mt-6">
        <span className="absolute bottom-1 left-0 top-1 w-px bg-line" aria-hidden="true" />
        <span
          className="toc-fill absolute left-0 top-1 w-px bg-electric"
          style={{ height: `calc((100% - 0.5rem) * ${(index + 1) / sections.length})` }}
          aria-hidden="true"
        />
        <ol className="space-y-1">
          {sections.map((s, i) => {
            const on = s.id === active;
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "group flex items-center gap-3 py-1.5 pl-5 text-[0.93rem] transition-colors duration-300",
                    on ? "font-semibold text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  <span className={cn("font-mono text-[0.7rem] transition-colors", on ? "text-electric" : "text-muted/70")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="transition-transform duration-300 group-hover:translate-x-0.5">{s.label}</span>
                  {s.id === "health" && <HeartPulse className="h-3.5 w-3.5 text-[#098474]" aria-hidden="true" />}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mt-10 rounded-[6px] border border-line bg-mist p-5 text-[0.85rem] leading-relaxed">
        <p className="font-semibold text-ink">{site.company.legalName}</p>
        <p className="mt-1">Company No. {site.company.registrationNumber}</p>
        <p>Registered in Sierra Leone</p>
      </div>
    </nav>
  );
}

/** Scrollable chip bar under the header on phones and tablets. */
function ChipNav({ active }: { active: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!el || !bar.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bar.current.scrollTo({ left: el.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
  }, [active]);
  return (
    <nav aria-label="On this page" className="sticky top-[72px] z-30 mt-8 border-y border-line bg-white/95 lg:hidden">
      <div ref={bar} className="no-scrollbar container-site flex gap-2 overflow-x-auto py-3">
        {sections.map((s) => {
          const on = s.id === active;
          return (
            <a
              key={s.id}
              data-id={s.id}
              href={`#${s.id}`}
              aria-current={on ? "true" : undefined}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-[0.82rem] font-medium transition-colors duration-300",
                on ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-body",
              )}
            >
              {s.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

function FactsStrip() {
  const directory = useDirectory();
  const active = directory.filter((d) => d.status === "Active").length;
  const { company } = site;
  const facts = [
    { icon: CalendarDays, label: "Incorporated", value: formatLongDate(company.incorporated) },
    { icon: Building2, label: "Registered office", value: "Lumley, Freetown" },
    { icon: BadgeCheck, label: "Company number", value: company.registrationNumber },
    { icon: Layers, label: "Divisions", value: `${active} active · ${directory.length - active} planned` },
  ];
  return (
    <div className="container-site relative z-10 -mt-12">
      <dl className="grid overflow-hidden rounded-[6px] border border-line bg-white shadow-[0_24px_60px_-30px_rgb(7_26_43/0.35)] sm:grid-cols-2 lg:grid-cols-4">
        {facts.map((f, i) => (
          <div
            key={f.label}
            data-reveal
            style={delay(i * 80)}
            className="fact flex items-start gap-4 border-line p-6"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-electric-soft text-royal">
              <f.icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div>
              <dt className="eyebrow text-muted">{f.label}</dt>
              <dd className="mt-1.5 font-display text-[1.05rem] font-semibold text-ink">{f.value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Introduction() {
  const { company } = site;
  return (
    <Block id="introduction" eyebrow="Introduction" title="Who we are." className="pt-14 lg:pt-20">
      <div className="mt-10 grid gap-10 xl:grid-cols-12">
        <div className="space-y-5 text-[1.05rem] leading-relaxed xl:col-span-7" data-reveal style={delay(80)}>
          <p className="text-[1.2rem] leading-relaxed text-ink">
            {company.legalName} is a {company.companyType.toLowerCase()} founded in Sierra Leone by {company.founder}. It
            was incorporated on {formatLongDate(company.incorporated)} and is registered with the {company.registry}.
          </p>
          <p>
            Based in Freetown, we focus today on software, connectivity and IT systems for businesses and institutions.
            Technology is our first division and the starting point for a company that will bring several professions
            together.
          </p>
          <p>
            A school can buy computers and still struggle to use them. It needs a reliable network, software that fits
            the way teachers work and people who know how to keep the system running. That connection between tools and
            people shapes our work, and we want the people who use our systems to have a voice in how they are designed.
          </p>
          <p>
            We also want young people to have a place to practise, ask questions and learn from others. Our voluntary
            community welcomes people at the beginning of their journey as well as experienced professionals willing to
            share what they know.
          </p>
        </div>
        <figure className="xl:col-span-5" data-reveal="scale" style={delay(180)}>
          <div className="relative overflow-hidden rounded-[6px] bg-navy-900 p-8 text-white">
            <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
            <span className="sheen pointer-events-none absolute inset-0" aria-hidden="true" />
            <span className="relative block h-[3px] w-12 bg-gold" aria-hidden="true" />
            <blockquote className="relative mt-6 font-display text-[1.45rem] font-medium leading-snug text-white">
              {site.tagline}
            </blockquote>
            <figcaption className="relative mt-6 text-[0.9rem] text-white/60">{site.foundation} · {site.outlook}</figcaption>
          </div>
        </figure>
      </div>
    </Block>
  );
}

function VisionMission() {
  return (
    <Block id="vision" eyebrow="Vision & mission" title="Where we are going, and how we will get there.">
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {[
          { label: "Our vision", text: site.vision, accent: "var(--color-gold)" },
          { label: "Our mission", text: site.mission, accent: "var(--color-electric)" },
        ].map((b, i) => (
          <div key={b.label} data-reveal style={delay(i * 120)}>
            <div className="hover-lift relative h-full overflow-hidden rounded-[6px] border border-line bg-white p-8 lg:p-10">
              <span className="line-grow absolute inset-x-0 top-0 h-[3px]" style={{ backgroundColor: b.accent }} aria-hidden="true" />
              <h3 className="eyebrow text-muted">{b.label}</h3>
              <p className="mt-5 font-display text-[1.3rem] font-medium leading-snug text-ink lg:text-[1.45rem]">{b.text}</p>
            </div>
          </div>
        ))}
      </div>
    </Block>
  );
}

function WhatWeDo() {
  const directory = useDirectory();
  const tech = divisions.find((d) => d.id === "technologies");
  const academyDivision = divisions.find((d) => d.id === "academy");
  const academy = academyDivision ? getPlan(academyDivision.slug, academyDivision) : undefined;
  return (
    <Block
      id="what-we-do"
      eyebrow="What we do"
      title="Technology today. More professions as we grow."
      intro="Technology is the division we run today. The others are planned, and each will open when the right people and partnerships are in place."
    >
      <div className="mt-10 grid gap-5 xl:grid-cols-5">
        {tech && (
          <div className="xl:col-span-3" data-reveal>
            <div className="relative h-full overflow-hidden rounded-[6px] bg-navy-900 p-8 text-white lg:p-10">
              <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
              <div className="relative flex items-center justify-between gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-[4px] bg-white/10 text-electric">
                  <DivisionIcon id="technologies" className="h-5 w-5" />
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-electric/15 px-3 py-1 text-[0.75rem] font-semibold text-electric">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-electric" aria-hidden="true" />
                  Active
                </span>
              </div>
              <h3 className="relative mt-6 text-[1.6rem] font-semibold text-white">{tech.name}</h3>
              <p className="relative mt-3 leading-relaxed text-white/65">{tech.description}</p>
              <ul className="relative mt-6 grid gap-3 sm:grid-cols-2">
                {tech.capabilities.map((c, i) => (
                  <li key={c.title} className="flex items-start gap-2.5 text-[0.95rem] text-white/85" data-reveal style={delay(150 + i * 70)}>
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-electric" aria-hidden="true" />
                    {c.title}
                  </li>
                ))}
              </ul>
              <Link to={divisionPath(tech)} className="group relative mt-8 inline-flex items-center gap-1.5 font-semibold text-white hover:text-electric">
                See what we offer
                <ArrowUpRight className={arrow} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
        {academyDivision && academy && (
          <div className="xl:col-span-2" data-reveal style={delay(120)}>
            <div className="hover-lift h-full rounded-[6px] border border-line bg-white p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#5b5bd6]/10 text-[#5b5bd6]">
                <DivisionIcon id="academy" className="h-5 w-5" />
              </span>
              <p className="eyebrow mt-6 text-muted">Building next · {academyDivision.shortName}</p>
              <h3 className="mt-3 text-[1.35rem] font-semibold">{academy.goal}</h3>
              <p className="mt-3 leading-relaxed">{academy.example}</p>
              <Link to={divisionPath(academyDivision)} className="group mt-6 inline-flex items-center gap-1.5 font-semibold text-royal">
                About the {academyDivision.shortName}
                <ArrowUpRight className={arrow} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>

      <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {directory.map((d, i) => (
          <li key={d.slug} data-reveal style={delay((i % 4) * 70)}>
            <Link to={divisionPath(d)} className="hover-lift group flex h-full flex-col rounded-[6px] border border-line bg-white p-5">
              <span className="flex items-center justify-between">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-[4px] transition-transform duration-300 group-hover:scale-110"
                  style={{ color: d.accent, backgroundColor: `color-mix(in srgb, ${d.accent} 12%, transparent)` }}
                >
                  <DivisionIcon id={d.icon} className="h-5 w-5" />
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold",
                    d.status === "Active" ? "bg-electric-soft text-royal" : "bg-mist text-muted",
                  )}
                >
                  {d.status}
                </span>
              </span>
              <span className="mt-4 flex items-center gap-1 font-semibold text-ink">
                {d.shortName}
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
              </span>
              <span className="mt-1.5 text-[0.88rem] leading-snug">{d.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Block>
  );
}

const ECG = "M0 40 H70 L82 40 L90 22 L98 58 L108 6 L118 70 L126 40 H180 L190 40 L196 30 L204 48 L210 40 H300";
const TEAL = "#098474";

function Health() {
  const plan = getPlan("health");
  if (!plan) return null;
  return (
    <section id="health" aria-labelledby="health-title" className="about-anchor py-16 lg:py-20">
      <div className="relative overflow-hidden rounded-[6px] border border-[#098474]/20 bg-[#098474]/[0.04] p-6 sm:p-10">
        <div className="grid gap-10 xl:grid-cols-12">
          <div className="xl:col-span-7" data-reveal>
            <div className="flex flex-wrap items-center gap-3">
              <Eyebrow color={TEAL}>Health</Eyebrow>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[0.7rem] font-semibold text-muted ring-1 ring-line">
                Coming soon
              </span>
            </div>
            <h2 id="health-title" className="mt-5 text-[1.9rem] font-semibold leading-[1.1] sm:text-[2.4rem] lg:text-[2.7rem]">
              {plan.goal}
            </h2>
            <p className="mt-5 text-[1.05rem] leading-relaxed">{plan.example}</p>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
              This division is not open yet. We will open it only when qualified health professionals, partnerships and
              professional safeguards are in place.
            </p>
          </div>
          <div className="xl:col-span-5" data-reveal="scale" style={delay(120)}>
            <div className="relative overflow-hidden rounded-[6px] bg-navy-900 p-6">
              <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
              <div className="relative flex items-center gap-3 text-white">
                <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#098474]/30 text-[#5fd3c2]">
                  <span className="halo absolute inset-0 rounded-full border border-[#5fd3c2]/60" aria-hidden="true" />
                  <HeartPulse className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-display font-semibold">KAFT Health</span>
              </div>
              <svg viewBox="0 0 300 80" className="relative mt-6 h-24 w-full" aria-hidden="true" preserveAspectRatio="none">
                <path d={ECG} pathLength={1} className="ecg-line" fill="none" stroke="#5fd3c2" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={ECG} pathLength={1} className="ecg-pulse" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <p className="relative mt-4 text-[0.85rem] text-white/55">Who it is for</p>
              <ul className="relative mt-3 flex flex-wrap gap-2">
                {plan.audiences.map((a) => (
                  <li key={a} className="rounded-full border border-white/15 px-3 py-1 text-[0.8rem] text-white/80">
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {plan.capabilities.map((c, i) => (
            <div key={c.title} data-reveal style={delay(i * 120)}>
              <div className="hover-lift h-full rounded-[6px] border border-line bg-white p-7">
                <h3 className="text-[1.15rem] font-semibold">{c.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed">{c.text}</p>
                <ul className="mt-5 space-y-2.5">
                  {c.services.map((s) => (
                    <li key={s} className="flex items-start gap-2.5 text-[0.92rem] text-ink">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#098474]" aria-hidden="true" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
        <Link to="/divisions/health" className="group mt-8 inline-flex items-center gap-1.5 font-semibold text-[#098474]">
          Read the full health plan
          <ArrowUpRight className={arrow} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function Values() {
  return (
    <Block
      id="values"
      eyebrow="What we stand for"
      title="The principles behind our work."
      intro="These values guide how we choose work, how we treat the people we serve and how we grow."
    >
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {values.map((v, i) => (
          <li key={v.title} data-reveal style={delay((i % 3) * 80)}>
            <div className="hover-lift group h-full rounded-[6px] border border-line bg-white p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-[4px] bg-electric-soft text-electric transition-colors duration-300 group-hover:bg-electric group-hover:text-white">
                <v.icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{v.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed">{v.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </Block>
  );
}

function HowWeGrow() {
  return (
    <Block
      id="how-we-grow"
      eyebrow="How we grow"
      title="Founded in Sierra Leone. Built for Africa and beyond."
      intro="Three principles decide how and when KAFT expands."
    >
      <div className="relative mt-10 pl-10" data-reveal>
        <span className="line-grow-y absolute bottom-2 left-[11px] top-2 w-px bg-gradient-to-b from-electric to-gold" aria-hidden="true" />
        <ol className="space-y-8">
          {principles.map((p, i) => (
            <li key={p.title} className="relative" data-reveal="left" style={delay(150 + i * 140)}>
              <span className="absolute -left-10 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-electric/40 bg-white font-mono text-[0.68rem] text-royal">
                {i + 1}
              </span>
              <h3 className="text-[1.1rem] font-semibold">{p.title}</h3>
              <p className="mt-1.5 max-w-2xl leading-relaxed">{p.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative mt-14" data-reveal>
        <span
          className="line-grow absolute left-0 right-0 top-[7px] hidden h-px bg-gradient-to-r from-gold via-electric to-electric/30 md:block"
          aria-hidden="true"
        />
        <ol className="grid gap-6 md:grid-cols-3">
          {outlook.map((o, i) => (
            <li key={o.stage} className="relative flex flex-col" data-reveal style={delay(250 + i * 160)}>
              <span
                className="relative z-10 block h-[15px] w-[15px] rounded-full border-2 border-white bg-gold shadow-[0_0_0_4px_rgb(200_164_93/0.2)]"
                aria-hidden="true"
              />
              <div className="hover-lift mt-5 flex-1 rounded-[6px] border border-line bg-white p-7">
                <span className="font-mono text-xs text-muted">
                  0{i + 1} · {o.stage}
                </span>
                <h3 className="mt-3 text-[1.35rem] font-semibold">{o.place}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed">{o.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Block>
  );
}

function CompanyDetails() {
  const { company, contact } = site;
  return (
    <Block id="company" eyebrow="Company details" title="Registered, verifiable and easy to reach.">
      <div className="mt-10 grid gap-5 xl:grid-cols-5">
        <div className="xl:col-span-3" data-reveal>
          <div className="h-full rounded-[6px] border border-line bg-white p-6 sm:p-8">
            <h3 className="text-xl font-semibold">Company information</h3>
            <dl className="mt-6 divide-y divide-line text-[0.95rem]">
              {[
                ["Legal name", company.legalName],
                ["Company type", company.companyType],
                ["Company number", company.registrationNumber],
                ["Incorporated", `${formatLongDate(company.incorporated)}, Sierra Leone`],
                ["Registered with", company.registry],
                ["Registered office", company.registeredOffice],
                ["Founder", company.founder],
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
        </div>
        <div className="flex flex-col gap-5 xl:col-span-2" data-reveal style={delay(120)}>
          <div className="rounded-[6px] border border-line bg-white p-6 sm:p-8">
            <h3 className="text-xl font-semibold">Leadership</h3>
            <p className="mt-4 leading-relaxed">
              We aim to pair professional expertise with local knowledge. As we grow, each division will need leaders who
              understand the field, listen to the people it serves and make time to develop the next generation of
              practitioners.
            </p>
            <a href="#team" className="mt-5 inline-flex font-semibold text-royal">
              Meet the team →
            </a>
          </div>
          <div className="rounded-[6px] bg-navy-900 p-6 text-white sm:p-8">
            <h3 className="text-xl font-semibold text-white">Talk to us</h3>
            <ul className="mt-4 space-y-2 text-[0.95rem] text-white/75 [overflow-wrap:anywhere]">
              <li>
                <a href={`mailto:${contact.email}`} className="hover:text-white">
                  {contact.email}
                </a>
              </li>
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-white">
                  {contact.phone}
                </a>
              </li>
              <li>{contact.address}</li>
            </ul>
            <Link to="/contact" className="mt-5 inline-flex font-semibold text-electric hover:text-white">
              Contact KAFT →
            </Link>
          </div>
        </div>
      </div>
    </Block>
  );
}

export default function AboutPage() {
  const active = useScrollSpy(sections.map((s) => s.id));
  const progress = useReadingProgress();
  return (
    <>
      <Seo
        title="About KAFT"
        description="KAFT Limited is a private limited company founded in Sierra Leone. Learn who we are, our vision and mission, our divisions including health, our values and our company details."
      />
      <div ref={progress} className="reading-progress" aria-hidden="true" />
      <AboutHero />
      <FactsStrip />
      <ChipNav active={active} />
      <div className="container-site lg:grid lg:grid-cols-12 lg:gap-12 xl:gap-16">
        <aside className="hidden lg:col-span-3 lg:block">
          <SideNav active={active} />
        </aside>
        <div className="min-w-0 lg:col-span-9">
          <Introduction />
          <VisionMission />
          <WhatWeDo />
          <Health />
          <Values />
          <HowWeGrow />
          <CompanyDetails />
        </div>
      </div>
      <Team />
      <CtaBand
        title="Work with KAFT."
        text="Partner with us, join our team as we grow, or talk to us about what you need."
        primary={{ label: "Partner with us", to: "/partnerships" }}
        secondary={{ label: "Join KAFT", to: "/join" }}
      />
    </>
  );
}
