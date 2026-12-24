import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { PlaceholderProjectCard, ProjectCard } from "@/components/projects/ProjectCards";
import { projectCategories } from "@/content/projects";
import { useProjects } from "@/services/content";
import type { ProjectCategory } from "@/types/content";

type Filter = "all" | ProjectCategory;

export function ProjectsShowcase() {
  const [filter, setFilter] = useState<Filter>("all");
  const { items: projects } = useProjects();
  const visible = projects.filter((p) => filter === "all" || p.category === filter).slice(0, 6);
  const placeholderCats = filter === "all" ? projectCategories.slice(0, 3) : projectCategories.filter((c) => c.id === filter);

  return (
    <section className="py-24 lg:py-32" aria-labelledby="projects-title">
      <div className="container-site">
        <SectionHeading
          align="split"
          eyebrow="Projects & Initiatives"
          title={<span id="projects-title">Work that turns ambition into results.</span>}
          intro="Our portfolio will showcase verified technology, education, infrastructure, business and real estate work as it is completed and approved for publication."
        />

        <FilterTabs
          label="Filter projects"
          className="mt-12"
          options={[{ id: "all" as Filter, label: "All" }, ...projectCategories]}
          value={filter}
          onChange={setFilter}
        />

        <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <li key={p.id}>
              <ProjectCard project={p} />
            </li>
          ))}
          {visible.length === 0 &&
            placeholderCats.map((c) => (
              <li key={c.id}>
                <PlaceholderProjectCard category={c.label} />
              </li>
            ))}
        </ul>

        <div className="mt-12" data-reveal>
          <ButtonLink to="/projects" variant="secondary">
            View portfolio <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
