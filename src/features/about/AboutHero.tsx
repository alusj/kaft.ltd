import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { Link } from "react-router";
import { ArrowDown, ChevronRight } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { DivisionIcon } from "@/components/brand/DivisionIcon";
import { buttonClass } from "@/components/ui/Button";
import { useDirectory } from "@/content/directory";

const TITLE = "One company, many professions, built in Sierra Leone.";

/** Splits a heading into words that slide up one after another. */
function RisingTitle({ text, start = 120 }: { text: string; start?: number }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          <span className="word-mask">
            <span style={{ "--d": `${start + i * 70}ms` } as CSSProperties}>{word}</span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

/** Slowly turning ring of KAFT divisions around the company mark. */
function DivisionOrbit() {
  const items = useDirectory();
  const step = 360 / items.length;
  return (
    <div
      className="relative mx-auto aspect-square w-[min(84vw,300px)] [--r:calc(min(84vw,300px)*0.43)] sm:w-[380px] sm:[--r:164px] lg:w-[440px] lg:[--r:190px]"
      aria-hidden="true"
    >
      <div className="absolute inset-[7%] rounded-full border border-white/10" />
      <div className="orbit-rev absolute inset-[24%] rounded-full border border-dashed border-electric/25" />
      <div className="orbit-spin absolute inset-0">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
          {items.map((d, i) => {
            const a = ((i * step - 90) * Math.PI) / 180;
            return (
              <line
                key={d.slug}
                className="flow"
                x1="50"
                y1="50"
                x2={50 + 43 * Math.cos(a)}
                y2={50 + 43 * Math.sin(a)}
                stroke={d.status === "Active" ? "var(--color-electric)" : "rgb(255 255 255 / 0.16)"}
                strokeWidth="0.25"
              />
            );
          })}
        </svg>
        {items.map((d, i) => {
          const angle = i * step - 90;
          const active = d.status === "Active";
          return (
            <div
              key={d.slug}
              className="absolute left-1/2 top-1/2"
              style={{ transform: `rotate(${angle}deg) translate(var(--r)) rotate(${-angle}deg)` }}
            >
              <div className="-translate-x-1/2 -translate-y-1/2">
                <div className="orbit-counter flex flex-col items-center gap-1.5">
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-navy-800 sm:h-12 sm:w-12">
                    {(active || d.slug === "health") && (
                      <span
                        className="halo absolute inset-0 rounded-full border"
                        style={{ borderColor: d.accent, "--d": `${i * 0.4}s` } as CSSProperties}
                      />
                    )}
                    <DivisionIcon id={d.icon} className="h-5 w-5" style={{ color: d.accent }} />
                  </span>
                  <span className="hidden whitespace-nowrap font-mono text-[0.6rem] uppercase tracking-[0.14em] text-white/55 sm:block">
                    {d.shortName}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-navy-950 shadow-[0_0_60px_-10px_rgb(38_132_255/0.55)] sm:h-28 sm:w-28">
        <span className="halo absolute inset-0 rounded-full border border-electric/50" />
        <span className="halo absolute inset-0 rounded-full border border-gold/40" style={{ "--d": "1.8s" } as CSSProperties} />
        <LogoMark className="h-11 w-11 text-white sm:h-12 sm:w-12" />
      </div>
    </div>
  );
}

export function AboutHero() {
  const ref = useRef<HTMLElement>(null);

  // Soft light that follows the pointer on desktop; skipped on touch screens and for reduced motion.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    el.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <section ref={ref} className="spotlight relative overflow-hidden bg-navy-900 pb-24 pt-28 text-white lg:pb-28 lg:pt-36">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="glow pointer-events-none absolute -left-[20%] top-[-30%] h-[70%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgb(38_132_255/0.22),transparent)]"
        aria-hidden="true"
      />
      <div
        className="glow pointer-events-none absolute -right-[15%] bottom-[-35%] h-[75%] w-[60%] rounded-full bg-[radial-gradient(closest-side,rgb(200_164_93/0.16),transparent)]"
        style={{ animationDelay: "-9s" }}
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-electric via-electric to-gold" aria-hidden="true" />

      <div className="container-site relative grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <nav aria-label="Breadcrumb" className="rise">
            <ol className="flex flex-wrap items-center gap-1.5 text-[0.8rem] text-white/50">
              <li>
                <Link to="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              <li className="flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span aria-current="page" className="text-white/80">
                  About
                </span>
              </li>
            </ol>
          </nav>
          <p className="eyebrow rise mt-9 flex items-center gap-3 text-electric" style={{ "--reveal-delay": "60ms" } as CSSProperties}>
            <span className="h-px w-8 bg-current" aria-hidden="true" />
            About KAFT Limited
          </p>
          <h1 className="mt-5 text-[2.3rem] font-semibold leading-[1.06] text-white sm:text-[3rem] lg:text-[3.5rem]">
            <RisingTitle text={TITLE} />
          </h1>
          <p
            className="rise mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-white/70"
            style={{ "--reveal-delay": "650ms" } as CSSProperties}
          >
            We started with technology. Our long-term ambition is to bring professionals from different fields, from
            software and education to health and law, together to solve problems no single discipline can solve alone.
          </p>
          <div className="rise mt-9 flex flex-wrap gap-3" style={{ "--reveal-delay": "800ms" } as CSSProperties}>
            <a href="#introduction" className={buttonClass({ variant: "primary", size: "lg" })}>
              Read our story
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
            </a>
            <Link to="/divisions" className={buttonClass({ variant: "outline-light", size: "lg" })}>
              Explore our divisions
            </Link>
          </div>
        </div>
        <div className="rise lg:col-span-5" style={{ "--reveal-delay": "300ms" } as CSSProperties}>
          <DivisionOrbit />
        </div>
      </div>
    </section>
  );
}
