import type { NewsCategory, NewsPost } from "@/types/content";

/**
 * Published news and insights only, newest first. Add posts here (or later
 * via the admin dashboard / `news_posts` table) once approved.
 */
export const newsPosts: NewsPost[] = [];

export const newsCategories: { id: NewsCategory; label: string; text: string }[] = [
  { id: "announcement", label: "Announcements", text: "Company news, milestones and official updates from KAFT Limited." },
  { id: "division-update", label: "Division updates", text: "Progress and new services across our six divisions." },
  { id: "academy", label: "Academy & programs", text: "Program launches, intakes and learning opportunities." },
  { id: "insight", label: "Insights", text: "Perspectives on technology, skills, enterprise and development." },
];

export const getNewsPost = (slug: string | undefined) => newsPosts.find((p) => p.slug === slug);

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
