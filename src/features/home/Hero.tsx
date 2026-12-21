import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { HeroComposition } from "@/components/art/HeroComposition";
import { ButtonLink } from "@/components/ui/Button";
import { useDirectory } from "@/content/directory";
import { divisionPath } from "@/content/divisions";
import { site } from "@/config/site";
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white" aria-labelledby="hero-title">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[620px] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, rgb(20 93 160 / 0.55), transparent 65%)" }}
        aria-hidden="true"
      />
      <div className="container-site relative grid gap-14 pb-20 pt-32 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-40">
        <div className="lg:col-span-6 lg:pt-6">
          <p className="rise eyebrow flex items-center gap-3 text-gold">
            <span className="h-px w-8 bg-current" aria-hidden="true" />
            {site.name}
          </p>
          <h1
            id="hero-title"
            style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
            className="rise mt-6 text-[2.5rem] font-semibold leading-[1.03] text-white sm:text-[3.4rem] lg:text-[3.6rem] xl:text-[4rem]"
          >
            Building the future through technology, innovation{" "}
            <span className="text-electric">&amp;</span> development.
          </h1>
          <p
            style={{ "--reveal-delay": "160ms" } as React.CSSProperties}
            className="rise mt-7 max-w-xl text-[1.08rem] leading-relaxed text-white/70"
          >
            {site.description}
          </p>
          <div
            style={{ "--reveal-delay": "240ms" } as React.CSSProperties}
            className="rise mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <ButtonLink to="/divisions" size="lg">
              Explore Our Divisions
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/partnerships" variant="outline-light" size="lg">
              Partner With KAFT
            </ButtonLink>
          </div>
        </div>
        <div
          style={{ "--reveal-delay": "200ms" } as React.CSSProperties}
          className="rise h-[380px] sm:h-[460px] lg:col-span-6 lg:h-[520px]"
        >
          <HeroComposition />
        </div>
      </div>
      {/* Division index strip */}
      <nav aria-label="Divisions" className="relative border-t border-white/10">
        <div className="container-site">
        <ul className="grid grid-cols-2 gap-px border-x border-white/10 bg-white/10 sm:grid-cols-4 2xl:grid-cols-8">
          {useDirectory().map((d) => (
            <li key={d.id} className="bg-navy-900">
              <Link
                to={divisionPath(d)}
                className="group relative flex h-full flex-col gap-1.5 px-4 py-5 transition-colors hover:bg-white/[0.04]"
              >
                <span
                  className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                  style={{ backgroundColor: d.accent }}
                  aria-hidden="true"
                />
                <span className="font-mono text-[0.66rem] text-white/65">{d.index} · {d.status}</span>
                <span className="text-[0.88rem] font-medium text-white/85 group-hover:text-white">{d.shortName}</span>
              </Link>
            </li>
          ))}
        </ul>
        </div>
      </nav>
    </section>
  );
}
