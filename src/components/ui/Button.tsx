import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline-light" | "gold";
type Size = "md" | "lg";

const base =
  "group inline-flex items-center justify-center gap-2 font-medium transition-all duration-300 ease-[var(--ease-out-soft)] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "bg-electric text-white hover:bg-royal shadow-[0_8px_24px_-12px_rgb(38_132_255/0.8)]",
  secondary: "bg-navy-900 text-white hover:bg-navy-700",
  ghost: "text-ink hover:text-royal",
  "outline-light": "border border-white/25 text-white hover:border-white/60 hover:bg-white/5",
  gold: "bg-gold text-navy-950 hover:bg-[#d5b574]",
};

const sizes: Record<Size, string> = {
  md: "h-10 px-4 text-sm rounded-[4px]",
  lg: "h-12 px-6 text-[0.95rem] rounded-[4px]",
};

interface Common {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function buttonClass({ variant = "primary", size = "md", className }: Omit<Common, "children">) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({ variant, size, className, ...props }: Common & ComponentProps<"button">) {
  return <button className={buttonClass({ variant, size, className })} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: Common & ComponentProps<typeof Link>) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}
