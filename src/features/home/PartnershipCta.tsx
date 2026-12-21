import { ArrowRight, Building, Cpu, Globe2, GraduationCap, HardHat, Landmark, Users } from "lucide-react";
import { SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { partnerTypes } from "@/content/partners";

const icons = {
  investors: Landmark,
  technology: Cpu,
  education: GraduationCap,
  government: Building,
  construction: HardHat,
  entrepreneurs: Users,
  development: Globe2,
} as const;

export function PartnershipCta() {
  return (
    <section className="border-t border-line bg-white py-24 lg:py-32" aria-labelledby="partner-title">
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow="Partnerships"
              title={<span id="partner-title">Build what comes next with KAFT.</span>}
              intro="We are seeking partners who share a long-term view of development. Whether you invest, build, teach or innovate, there is a place to work together across our divisions."
              action={
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <ButtonLink to="/partnerships" size="lg">
                    Partner with KAFT <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                  <ButtonLink to="/partnerships?interest=investors#apply" size="lg" variant="ghost" className="border border-line">
                    Invest in KAFT
                  </ButtonLink>
                  <ButtonLink to="/join" size="lg" variant="secondary">Join KAFT</ButtonLink>
                </div>
              }
            />
          </div>
        </div>
        <ul className="grid gap-px self-start overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:col-span-7">
          {partnerTypes.map((p, i) => {
            const Icon = icons[p.id];
            return (
              <li
                key={p.id}
                data-reveal
                style={{ "--reveal-delay": `${(i % 2) * 80}ms` } as React.CSSProperties}
                className="bg-white p-7 last:sm:col-span-2"
              >
                <Icon className="h-5 w-5 text-royal" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-4 text-[1.05rem] font-semibold">{p.label}</h3>
                <p className="mt-1.5 text-[0.92rem] leading-relaxed">{p.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
