import { useState } from "react";
import { FolderSearch, ShieldCheck } from "lucide-react";
import { Seo } from "@/components/seo/Seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { CtaBand } from "@/components/layout/CtaBand";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { SelectField } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { PlaceholderProjectCard, ProjectCard } from "@/components/projects/ProjectCards";
import { projectCategories } from "@/content/projects";
import { useProjects } from "@/services/content";
import { divisions } from "@/content/divisions";
import type { ProjectCategory } from "@/types/content";

type Filter = "all" | ProjectCategory;

export default function ProjectsPage() {
  const [category, setCategory] = useState<Filter>("all");
  const [division, setDivision] = useState("");
  const { items: projects } = useProjects();
  const visible = projects.filter(
    (p) => (category === "all" || p.category === category) && (!division || p.divisionId === division),
  );
  const placeholders = category === "all" ? projectCategories : projectCategories.filter((c) => c.id === category);

  return (
    <>
      <Seo
        title="Projects & Portfolio"
        description="Verified technology, education, infrastructure, business development and real estate work from KAFT Limited."
      />
      <PageHeader
        eyebrow="Portfolio"
        title="Projects & Portfolio"
        intro="Technology, education, infrastructure, business development and real estate work from across KAFT's divisions."
        crumbs={[{ label: "Projects" }]}
      />

      <section className="py-16 lg:py-24" aria-labelledby="portfolio-title">
        <div className="container-site">
          <h2 id="portfolio-title" className="sr-only">Portfolio</h2>

          <div className="flex items-start gap-3 rounded-[6px] border border-line bg-mist p-5 text-[0.93rem] text-ink" role="note">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-royal" aria-hidden="true" />
            <p>
              <strong className="font-semibold">Our publication standard:</strong> we only publish projects that have been
              completed or formally confirmed, with the client's agreement where required. Reserved spaces below are clearly
              marked until verified projects are added.
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <FilterTabs
              label="Filter by category"
              options={[{ id: "all" as Filter, label: "All categories" }, ...projectCategories]}
              value={category}
              onChange={setCategory}
            />
            <SelectField
              className="lg:w-64"
              label="Division"
              name="division"
              placeholder="All divisions"
              options={divisions.map((d) => ({ value: d.id, label: d.shortName }))}
              value={division}
              onChange={(_, v) => setDivision(v)}
            />
          </div>

          <div aria-live="polite">
            {visible.length > 0 ? (
              <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visible.map((p) => (
                  <li key={p.id}>
                    <ProjectCard project={p} />
                  </li>
                ))}
              </ul>
            ) : projects.length > 0 ? (
              <div className="mt-10">
                <EmptyState icon={FolderSearch} title="No projects match these filters">
                  Try another category or division.
                </EmptyState>
              </div>
            ) : (
              <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {placeholders.map((c) => (
                  <li key={c.id}>
                    <PlaceholderProjectCard category={c.label} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <CtaBand
        title="Have a project in mind?"
        text="Talk to us about technology, training, business support, property or construction work."
        primary={{ label: "Start a conversation", to: "/contact" }}
        secondary={{ label: "Explore divisions", to: "/divisions" }}
      />
    </>
  );
}
