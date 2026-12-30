import type { ComponentType } from "react";
import { Link, Navigate, useParams } from "react-router";
import { ArrowDown } from "lucide-react";
import { Seo } from "@/components/seo/Seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { buttonClass } from "@/components/ui/Button";
import { useDirectory, useDirectoryLoading } from "@/content/directory";
import { getPlan } from "@/content/divisionPlans";
import { divisionSlides } from "@/content/slides";
import { ImageSlides } from "@/components/media/ImageSlides";
import { getDivisionBySlug } from "@/content/divisions";
import type { Division, DivisionId } from "@/types/content";
import {
  DivisionCapabilities,
  DivisionContact,
  DivisionOverview,
  DivisionProcess,
  RelatedDivisions,
} from "@/features/divisions/DivisionSections";
import { AcademyModule } from "@/features/divisions/modules/AcademyModule";
import { ComputerLabModule } from "@/features/divisions/modules/ComputerLabModule";
import { RealEstateModule } from "@/features/divisions/modules/RealEstateModule";
import { ConstructionModule, EnterpriseModule, TechnologiesModule } from "@/features/divisions/modules/InquiryModules";

/**
 * Each division gets the shared template (overview, services, process,
 * related divisions) plus its own module: catalog, listings or tailored forms.
 */
const modules: Record<DivisionId, ComponentType<{ division: Division }>> = {
  technologies: TechnologiesModule,
  academy: AcademyModule,
  "computer-lab": ComputerLabModule,
  enterprise: EnterpriseModule,
  "real-estate": RealEstateModule,
  construction: ConstructionModule,
};

export default function DivisionPage() {
  const { slug } = useParams();
  const division = getDivisionBySlug(slug);
  const entry = useDirectory().find((d) => d.slug === slug);
  if (useDirectoryLoading())
    return (
      <p role="status" className="container-site py-40">
        Loading division…
      </p>
    );
  if (!entry) return <Navigate to="/divisions" replace />;
  const planned = entry.status !== "Active";
  const plan = getPlan(entry.slug, division);
  const slides = divisionSlides[entry.slug];
  const photos = slides?.length ? (
    <ImageSlides slides={slides} label={`What ${entry.name} focuses on`} accent={entry.accent} tone="dark" className="mt-12" />
  ) : null;
  if (!division || planned)
    return (
      <>
        <Seo title={entry.name} description={entry.status + " · " + entry.summary} />
        <PageHeader
          eyebrow={entry.status}
          title={entry.name}
          intro={entry.summary}
          crumbs={[{ label: "Divisions", to: "/divisions" }, { label: entry.title }]}
        >
          {entry.lead && <p className="mt-4 text-white/80">Division lead · {entry.lead}</p>}
          {planned && <p className="mt-5 text-white/80">Services are not yet available.</p>}
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            {plan && (
              <Link to="#plans" className={buttonClass({ size: "lg" })}>
                {planned ? "Explore our plans" : "Explore our focus"}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <Link
              className={buttonClass({ variant: "outline-light", size: "lg" })}
              to={planned ? "/join?division=" + entry.slug : "/contact"}
            >
              {planned ? "Join KAFT" : "Contact KAFT"}
            </Link>
          </div>
          {photos}
        </PageHeader>
        {plan && (
          <div id="plans" className="scroll-mt-20">
            <DivisionOverview
              planned
              division={{ ...plan, accent: entry.accent, summary: plan.goal, description: plan.example }}
            />
            <DivisionCapabilities planned division={{ ...plan, accent: entry.accent }} />
          </div>
        )}
        <DivisionContact slug={entry.slug} title={entry.title} accent={entry.accent} />
        <RelatedDivisions current={entry} />
      </>
    );
  const Module = modules[division.id];

  return (
    <>
      <Seo
        title={entry.name}
        description={`${division.description} Services: ${division.capabilities.map((c) => c.title).join(", ")}.`}
      />
      <PageHeader
        eyebrow={entry.lead ? "Active · Division lead · " + entry.lead : "Active"}
        title={entry.name}
        intro={division.description}
        accent={division.accent}
        crumbs={[{ label: "Divisions", to: "/divisions" }, { label: division.shortName }]}
      >
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link to={`#${division.primaryAction.anchor}`} className={buttonClass({ size: "lg" })}>
            {division.primaryAction.label}
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
          </Link>
          <Link to="/contact" className={buttonClass({ variant: "outline-light", size: "lg" })}>
            Contact KAFT
          </Link>
        </div>
        {photos}
      </PageHeader>
      <DivisionOverview division={division} />
      <DivisionCapabilities division={division} />
      <DivisionProcess division={division} />
      <Module division={division} />
      <DivisionContact slug={entry.slug} title={entry.title} accent={division.accent} />
      <RelatedDivisions current={division} />
    </>
  );
}
