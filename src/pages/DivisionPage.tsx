import type { ComponentType } from "react";
import { Link, Navigate, useParams } from "react-router";
import { ArrowDown } from "lucide-react";
import { Seo } from "@/components/seo/Seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { buttonClass } from "@/components/ui/Button";
import { useDirectory, useDirectoryLoading } from "@/content/directory";
import { getDivisionBySlug } from "@/content/divisions";
import type { Division, DivisionId } from "@/types/content";
import {
  DivisionCapabilities,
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
  if (!division || entry.status !== "Active")
    return (
      <>
        <Seo title={entry.name} description={entry.summary} />
        <PageHeader
          eyebrow={entry.status}
          title={entry.name}
          intro={entry.summary}
          crumbs={[{ label: "Divisions", to: "/divisions" }, { label: entry.title }]}
        />
        <section className="container-site py-20">
          <h2 className="text-3xl font-semibold">{entry.status}</h2>
          {entry.lead && <p className="mt-4">Division lead · {entry.lead}</p>}
          <p className="my-6 max-w-xl">
            {entry.status === "Active"
              ? "Contact our team to discuss this division’s services."
              : "This division does not offer services yet. You can register your interest in learning with the KAFT community as we develop our plans."}
          </p>
          <Link
            className={buttonClass({})}
            to={entry.status === "Active" ? "/contact" : "/join?division=" + entry.slug}
          >
            {entry.status === "Active" ? "Contact KAFT" : "Join KAFT"}
          </Link>
        </section>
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
        eyebrow={entry.lead ? "Division lead · " + entry.lead : "Active"}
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
      </PageHeader>
      <DivisionOverview division={division} />
      <DivisionCapabilities division={division} />
      <DivisionProcess division={division} />
      <Module division={division} />
      <RelatedDivisions current={division} />
    </>
  );
}
