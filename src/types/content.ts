/**
 * Content types shared by static content files today and a CMS/admin
 * dashboard later. Keep these in sync with supabase/migrations.
 */
export type DivisionId =
  | "technologies"
  | "academy"
  | "computer-lab"
  | "enterprise"
  | "real-estate"
  | "construction";

export interface Capability {
  title: string;
  text: string;
  services: string[];
}

export interface ProcessStep {
  title: string;
  text: string;
}

export interface Division {
  id: DivisionId;
  slug: string;
  index: string;
  name: string;
  shortName: string;
  summary: string;
  description: string;
  accent: string;
  /** Who the division serves */
  audiences: string[];
  /** Services grouped into capability areas */
  capabilities: Capability[];
  process: ProcessStep[];
  /** Main call to action in the page header; anchor is a section id on the division page */
  primaryAction: { label: string; anchor: string };
  /** Optional photography; supply real images in /public/images/divisions */
  image?: string;
}

export interface Course {
  id: string;
  title: string;
  track: string;
  level: string;
  summary: string;
  /** Leave undefined until confirmed; shown as "To be announced" */
  schedule?: string;
  duration?: string;
  format?: string;
  certification?: string;
  enrollmentOpen?: boolean;
}

export type ProjectCategory = "technology" | "education" | "infrastructure" | "business" | "real-estate";

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  divisionId: DivisionId;
  summary: string;
  location?: string;
  year?: string;
  image?: string;
  /** Only verified projects are published on the site */
  verified: true;
}

export interface Property {
  id: string;
  title: string;
  listingType: "sale" | "rent" | "lease" | "land";
  propertyType: "residential" | "commercial" | "land";
  location: string;
  price: string;
  description: string;
  images: string[];
  status?: "available" | "under_offer" | "sold" | "let";
  bedrooms?: number;
  bathrooms?: number;
  /** Free-text size, e.g. "450 m²" or "1 town lot" */
  size?: string;
}

export type NewsCategory = "announcement" | "division-update" | "academy" | "insight";

export interface NewsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: NewsCategory;
  /** ISO date, e.g. "2026-11-15" */
  publishedAt: string;
  divisionId?: DivisionId;
  coverImage?: string;
  /** Article body as paragraphs; "## " starts a subheading */
  body: string[];
}

export interface JobOpening {
  id: string;
  slug: string;
  title: string;
  divisionId?: DivisionId;
  location: string;
  type: "full-time" | "part-time" | "contract" | "internship" | "volunteer";
  summary: string;
  responsibilities: string[];
  requirements: string[];
  closingDate?: string;
}

export type InquiryType =
  | "general"
  | "partnership"
  | "service_request"
  | "property"
  | "course"
  | "careers";
