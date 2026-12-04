import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "split";
  action?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}

export function SectionHeading({ eyebrow, title, intro, tone = "light", align = "left", action, className, as: Heading = "h2" }: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div
      data-reveal
      className={cn(
        align === "split" ? "grid gap-6 lg:grid-cols-12 lg:items-end" : "max-w-3xl",
        className,
      )}
    >
      <div className={align === "split" ? "lg:col-span-7" : undefined}>
        <p className={cn("eyebrow flex items-center gap-3", dark ? "text-electric" : "text-royal")}>
          <span className="h-px w-8 bg-current" aria-hidden="true" />
          {eyebrow}
        </p>
        <Heading
          className={cn(
            "mt-5 text-[2rem] font-semibold leading-[1.08] sm:text-[2.6rem] lg:text-[3rem]",
            dark && "text-white",
          )}
        >
          {title}
        </Heading>
      </div>
      {(intro || action) && (
        <div className={align === "split" ? "lg:col-span-5 lg:pb-2" : "mt-6"}>
          {intro && <p className={cn("text-[1.05rem] leading-relaxed", dark ? "text-white/65" : "text-body")}>{intro}</p>}
          {action && <div className="mt-6">{action}</div>}
        </div>
      )}
    </div>
  );
}

export function PlaceholderBadge({ children = "Placeholder" }: { children?: ReactNode }) {
  return (
    <span className="eyebrow inline-flex items-center gap-1.5 rounded-[3px] border border-dashed border-gold/70 bg-gold-soft px-2 py-1 text-[0.62rem] text-[#8a6d2f]">
      {children}
    </span>
  );
}
