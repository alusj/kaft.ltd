import { cn } from "@/lib/utils";

interface LogoProps {
  tone?: "light" | "dark";
  className?: string;
  showDescriptor?: boolean;
}

/**
 * KAFT mark: a vertical pillar (foundation) with two converging planes —
 * blue for technology, gold for development. Replace with the final
 * logo artwork when available.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="6" y="6" width="7" height="28" fill="currentColor" />
      <path d="M16 20 28.5 6H35L22.5 20z" fill="var(--color-electric)" />
      <path d="M16 20h6.5L35 34h-6.5z" fill="var(--color-gold)" />
    </svg>
  );
}

export function Logo({ tone = "dark", className, showDescriptor = true }: LogoProps) {
  const light = tone === "light";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={cn("h-8 w-8", light ? "text-white" : "text-navy-900")} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.35rem] font-semibold tracking-[0.08em]",
            light ? "text-white" : "text-navy-900",
          )}
        >
          KAFT
        </span>
        {showDescriptor && (
          <span
            className={cn(
              "mt-1 font-mono text-[0.56rem] font-medium uppercase tracking-[0.32em]",
              light ? "text-white/55" : "text-muted",
            )}
          >
            Limited
          </span>
        )}
      </span>
    </span>
  );
}
