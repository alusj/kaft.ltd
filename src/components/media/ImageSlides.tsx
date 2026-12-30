import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { slideImage, type Slide } from "@/content/slides";
import { cn } from "@/lib/utils";

interface ImageSlidesProps {
  slides: Slide[];
  /** Name of the slide set, read out by screen readers */
  label: string;
  /** Colour of the label bar and the active dot */
  accent?: string;
  /** "dark" when placed on the navy header band */
  tone?: "light" | "dark";
  className?: string;
}

const WIDTHS = [640, 960, 1400, 1920];
const INTERVAL = 5500;

/**
 * Auto-playing photo slides with a short label on each photo.
 * Swipe on phones, arrows and dots everywhere; pauses on hover, on focus,
 * when the tab is hidden, and for people who ask for reduced motion.
 */
export function ImageSlides({ slides, label, accent = "var(--color-electric)", tone = "light", className }: ImageSlidesProps) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);
  const count = slides.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const go = useCallback(
    (next: number) => {
      const el = track.current;
      if (!el) return;
      const target = ((next % count) + count) % count;
      el.scrollTo({ left: target * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
    },
    [count, reduced],
  );

  // Keep the dots in step with swipes and arrow clicks.
  const onScroll = () => {
    const el = track.current;
    if (el && el.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const auto = playing && !hovered && !reduced && count > 1;
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") go(index + 1);
    }, INTERVAL);
    return () => window.clearInterval(id);
  }, [auto, go, index]);

  const dark = tone === "dark";
  const control = cn(
    "flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur transition-colors",
    "border-white/25 bg-navy-900/55 text-white hover:bg-navy-900/80",
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("relative", className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="relative overflow-hidden rounded-md bg-navy-800">
        <div
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          aria-live={auto ? "off" : "polite"}
        >
          {slides.map((s, i) => (
            <figure
              key={s.photo + i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${s.label}`}
              className="relative aspect-[4/3] w-full shrink-0 snap-start sm:aspect-[16/9] lg:aspect-[21/9]"
            >
              <img
                src={slideImage(s.photo, 1400, 700)}
                srcSet={WIDTHS.map((w) => `${slideImage(s.photo, w, Math.round(w / 2))} ${w}w`).join(", ")}
                sizes="(min-width: 1280px) 90vw, 100vw"
                alt={s.alt}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/25 to-transparent"
                aria-hidden="true"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-5 pb-16 sm:p-7 sm:pb-7 lg:p-9">
                <span
                  className="eyebrow inline-flex items-center gap-2 rounded-[3px] px-2.5 py-1 text-[0.66rem] text-white"
                  style={{ backgroundColor: accent }}
                >
                  {String(i + 1).padStart(2, "0")} · {s.label}
                </span>
                <span className="mt-3 block max-w-xl text-[1.02rem] font-medium leading-snug text-white sm:text-[1.2rem]">
                  {s.caption}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        {count > 1 && (
          <div className="absolute bottom-4 right-4 flex items-center gap-2 sm:bottom-6 sm:right-6">
            <button type="button" className={control} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause slides" : "Play slides"}>
              {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            </button>
            <button type="button" className={control} onClick={() => go(index - 1)} aria-label="Previous slide">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" className={control} onClick={() => go(index + 1)} aria-label="Next slide">
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {count > 1 && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.photo + i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show slide ${i + 1}: ${s.label}`}
                aria-current={i === index}
                className="group flex h-6 items-center"
              >
                <span
                  className={cn(
                    "block h-1 rounded-full transition-all duration-300",
                    i === index ? "w-8" : cn("w-4", dark ? "bg-white/25 group-hover:bg-white/50" : "bg-navy-900/15 group-hover:bg-navy-900/35"),
                  )}
                  style={i === index ? { backgroundColor: accent } : undefined}
                />
              </button>
            ))}
          </div>
          <p className={cn("font-mono text-[0.7rem]", dark ? "text-white/45" : "text-muted")}>
            Photos: Unsplash
          </p>
        </div>
      )}
    </section>
  );
}
