import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

interface CtaBandProps {
  title: ReactNode;
  text: string;
  primary: { label: string; to: string };
  secondary?: { label: string; to: string };
}

/** Closing call-to-action strip used at the bottom of inner pages. */
export function CtaBand({ title, text, primary, secondary }: CtaBandProps) {
  return (
    <section className="relative overflow-hidden bg-navy-900 py-20 text-white">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-site relative grid items-end gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7" data-reveal>
          <h2 className="text-[1.9rem] font-semibold leading-[1.12] text-white sm:text-[2.3rem]">{title}</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-white/65">{text}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end" data-reveal>
          <ButtonLink to={primary.to} size="lg" variant="gold">
            {primary.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
          {secondary && (
            <ButtonLink to={secondary.to} size="lg" variant="outline-light">
              {secondary.label}
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}
