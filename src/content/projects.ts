import type { Project, ProjectCategory } from "@/types/content";

/**
 * Verified projects only. Add an entry here (or later via the admin dashboard)
 * once a project has been confirmed for publication.
 */
export const projects: Project[] = [];

export const projectCategories: { id: ProjectCategory; label: string }[] = [
  { id: "technology", label: "Technology" },
  { id: "education", label: "Education" },
  { id: "infrastructure", label: "Infrastructure" },
  { id: "business", label: "Business development" },
  { id: "real-estate", label: "Real estate" },
];
