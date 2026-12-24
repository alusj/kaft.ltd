import { divisions } from "@/content/divisions";
import { newsCategories } from "@/content/news";
import { projectCategories } from "@/content/projects";
import { listingTypeLabels, propertyTypeLabels } from "@/content/properties";
import type { Field, TableConfig } from "./ContentEditor";

const divisionOptions = divisions.map((d) => ({ value: d.id, label: d.shortName }));
const fromLabels = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));
const slug: Field = {
  name: "slug",
  label: "Web address",
  hint: "Leave blank to make one from the title. It can’t be changed later.",
};
const publish: Field = { name: "published", label: "Publish on website", type: "checkbox" };
const shown = (r: Record<string, unknown>) => (r.published ? "Published" : "Draft");

export const contentTables: Record<string, TableConfig> = {
  News: {
    table: "news_posts",
    noun: "news post",
    order: "created_at.desc",
    intro: "Published posts appear on the News page, newest first.",
    status: shown,
    prepare: (r) => {
      if (r.published && !r.published_at) r.published_at = new Date().toISOString().slice(0, 10);
    },
    fields: [
      { name: "title", label: "Title", required: true },
      slug,
      { name: "category", label: "Category", type: "select", required: true, options: newsCategories.map((c) => ({ value: c.id, label: c.label })) },
      { name: "division", label: "Division", type: "select", options: divisionOptions },
      { name: "published_at", label: "Date", type: "date", hint: "Blank uses today’s date when published." },
      { name: "excerpt", label: "Short summary", type: "textarea" },
      { name: "body", label: "Article", type: "textarea", hint: "Leave an empty line between paragraphs. Start a line with ## for a subheading." },
      { name: "cover_image", label: "Cover picture", type: "image" },
      publish,
    ],
  },
  Projects: {
    table: "projects",
    noun: "project",
    order: "created_at.desc",
    intro: "A project appears on the Home and Projects pages once it is both verified and published.",
    status: (r) => (r.published && r.verified ? "Published" : r.published ? "Hidden until verified" : "Draft"),
    fields: [
      { name: "title", label: "Title", required: true },
      slug,
      { name: "category", label: "Category", type: "select", required: true, options: projectCategories.map((c) => ({ value: c.id, label: c.label })) },
      { name: "division", label: "Division", type: "select", required: true, options: divisionOptions },
      { name: "location", label: "Location" },
      { name: "year", label: "Year" },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "images", label: "Pictures", type: "images" },
      { name: "verified", label: "Verified", type: "checkbox", hint: "Tick only for real, confirmed work." },
      publish,
    ],
  },
  Properties: {
    table: "properties",
    noun: "property",
    order: "created_at.desc",
    intro:
      "Published listings appear on the Real Estate division page once Real Estate is set to Active under Divisions.",
    status: (r) => `${shown(r)} · ${String(r.status ?? "available").replace("_", " ")}`,
    fields: [
      { name: "title", label: "Title", required: true },
      slug,
      { name: "listing_type", label: "Listing", type: "select", required: true, options: fromLabels(listingTypeLabels) },
      { name: "property_type", label: "Property type", type: "select", required: true, options: fromLabels(propertyTypeLabels) },
      { name: "location", label: "Location", required: true },
      { name: "price", label: "Price", hint: "For example Le 450,000 per month. Blank shows “Price on request”." },
      { name: "bedrooms", label: "Bedrooms", type: "number" },
      { name: "bathrooms", label: "Bathrooms", type: "number" },
      { name: "size", label: "Size", hint: "For example 450 m² or 1 town lot." },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "available", label: "Available" },
          { value: "under_offer", label: "Under offer" },
          { value: "sold", label: "Sold" },
          { value: "let", label: "Let" },
        ],
      },
      { name: "description", label: "Description", type: "textarea" },
      { name: "images", label: "Pictures", type: "images" },
      publish,
    ],
  },
  Courses: {
    table: "courses",
    noun: "course",
    order: "sort_order,title",
    intro:
      "Published programs appear on the Academy division page and in its enrolment form once Academy is set to Active under Divisions.",
    status: (r) => `${shown(r)}${r.enrollment_open ? " · Enrolling" : ""}`,
    prepare: (r) => {
      if (r.sort_order == null) r.sort_order = 100;
    },
    fields: [
      { name: "title", label: "Title", required: true },
      slug,
      { name: "category", label: "Track", hint: "Programs with the same track are grouped together." },
      { name: "level", label: "Level" },
      { name: "schedule", label: "Schedule" },
      { name: "duration", label: "Duration" },
      { name: "format", label: "Format", hint: "For example In person, Online or Both." },
      { name: "certification", label: "Certification" },
      { name: "sort_order", label: "Display order", type: "number", hint: "Lower numbers come first." },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "enrollment_open", label: "Enrolment open", type: "checkbox" },
      publish,
    ],
  },
};
