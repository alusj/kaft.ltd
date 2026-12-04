import { Link } from "react-router";
import { ArrowRight, Lightbulb, Sprout, Wrench } from "lucide-react";

const principles = [
  {
    icon: Lightbulb,
    title: "Innovation",
    text: "Applying modern technology and new ideas to real problems faced by people, businesses and institutions.",
  },
  {
    icon: Wrench,
    title: "Practical solutions",
    text: "Work that is useful, usable and delivered with care — from a repaired laptop to a full digital system.",
  },
  {
    icon: Sprout,
    title: "Sustainable development",
    text: "Building skills, enterprises and infrastructure that keep creating value long after a project ends.",
  },
];

export function AboutIntro() {
  return (
    <section className="py-24 lg:py-32" aria-labelledby="about-title">
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5" data-reveal>
          <p className="eyebrow flex items-center gap-3 text-royal">
            <span className="h-px w-8 bg-current" aria-hidden="true" />
            About KAFT
          </p>
          <h2 id="about-title" className="mt-5 text-[2rem] font-semibold leading-[1.08] sm:text-[2.6rem]">
            An African-founded company with a global outlook.
          </h2>
        </div>
        <div className="lg:col-span-7" data-reveal style={{ "--reveal-delay": "100ms" } as React.CSSProperties}>
          <p className="text-[1.15rem] leading-relaxed text-ink">
            KAFT Limited brings technology, education, entrepreneurship, infrastructure, real estate and construction
            together under one organization — because lasting development rarely happens in only one of these areas.
          </p>
          <p className="mt-5 leading-relaxed">
            Founded in Sierra Leone and built for growth across Africa and internationally, KAFT is organized into six
            focused divisions. Each serves its own clients and communities while drawing on the strengths of the others:
            technical capability, practical skills, business support and the physical infrastructure that enables them.
          </p>
          <Link
            to="/about"
            className="mt-8 inline-flex items-center gap-2 text-[0.95rem] font-semibold text-royal hover:text-electric"
          >
            Learn more about KAFT <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="container-site mt-20">
        <ul className="grid border-t border-line sm:grid-cols-3">
          {principles.map((p, i) => (
            <li
              key={p.title}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
              className="border-line py-10 sm:px-8 sm:first:pl-0 sm:[&:not(:last-child)]:border-r max-sm:border-b"
            >
              <p.icon className="h-6 w-6 text-electric" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="mt-5 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
