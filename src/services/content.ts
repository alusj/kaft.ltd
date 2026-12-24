/**
 * Website content edited in the admin portal. Each hook reads the published rows from
 * Supabase and falls back to the content written into the site when the database is
 * not connected or not set up yet.
 */
import { useEffect, useState } from "react";
import { connected, request } from "./community";
import { courses as builtInCourses } from "@/content/courses";
import { divisions } from "@/content/divisions";
import { newsPosts as builtInNews } from "@/content/news";
import { projects as builtInProjects } from "@/content/projects";
import { properties as builtInProperties } from "@/content/properties";
import type { Course, DivisionId, NewsCategory, NewsPost, Project, ProjectCategory, Property } from "@/types/content";

const cache = new Map<string, Promise<unknown>>();
function load<T>(path: string) {
  if (!cache.has(path))
    cache.set(
      path,
      request<T>(path).catch((e) => {
        cache.delete(path);
        throw e;
      }),
    );
  return cache.get(path) as Promise<T>;
}

/** Call after the admin portal saves, so open pages show the change. */
export function contentChanged() {
  cache.clear();
  window.dispatchEvent(new Event("content-change"));
}

function useLive<R, T>(path: string, map: (row: R) => T, fallback: T[]) {
  const [state, set] = useState({ items: fallback, loading: connected });
  useEffect(() => {
    if (!connected) return;
    let live = true;
    const run = () =>
      load<R[]>(path)
        .then((rows) => live && set({ items: rows.map(map), loading: false }))
        .catch(() => live && set({ items: fallback, loading: false }));
    run();
    window.addEventListener("content-change", run);
    return () => {
      live = false;
      window.removeEventListener("content-change", run);
    };
  }, [path, map, fallback]);
  return state;
}

const text = (v: string | null | undefined) => (v && v.trim() ? v : undefined);
const divisionId = (v: string | null | undefined): DivisionId =>
  (divisions.find((d) => d.id === v)?.id ?? "technologies") as DivisionId;

interface CourseRow {
  slug: string;
  title: string;
  category: string | null;
  level: string | null;
  summary: string | null;
  duration: string | null;
  schedule: string | null;
  format: string | null;
  certification: string | null;
  enrollment_open: boolean;
}
const toCourse = (r: CourseRow): Course => ({
  id: r.slug,
  title: r.title,
  track: text(r.category) ?? "Programs",
  level: text(r.level) ?? "All levels",
  summary: r.summary ?? "",
  duration: text(r.duration),
  schedule: text(r.schedule),
  format: text(r.format),
  certification: text(r.certification),
  enrollmentOpen: r.enrollment_open,
});
export const useCourses = () =>
  useLive(
    "rest/v1/courses?select=slug,title,category,level,summary,duration,schedule,format,certification,enrollment_open&order=sort_order,title",
    toCourse,
    builtInCourses,
  );

interface ProjectRow {
  slug: string;
  title: string;
  category: ProjectCategory;
  division: string;
  summary: string | null;
  location: string | null;
  year: string | null;
  images: string[];
}
const toProject = (r: ProjectRow): Project => ({
  id: r.slug,
  title: r.title,
  category: r.category,
  divisionId: divisionId(r.division),
  summary: r.summary ?? "",
  location: text(r.location),
  year: text(r.year),
  image: r.images[0],
  verified: true,
});
export const useProjects = () =>
  useLive(
    "rest/v1/projects?select=slug,title,category,division,summary,location,year,images&order=created_at.desc",
    toProject,
    builtInProjects,
  );

interface PropertyRow {
  slug: string;
  title: string;
  listing_type: Property["listingType"];
  property_type: Property["propertyType"];
  location: string;
  price: string | null;
  description: string | null;
  images: string[];
  status: Property["status"];
  bedrooms: number | null;
  bathrooms: number | null;
  size: string | null;
}
const toProperty = (r: PropertyRow): Property => ({
  id: r.slug,
  title: r.title,
  listingType: r.listing_type,
  propertyType: r.property_type,
  location: r.location,
  price: r.price ?? "Price on request",
  description: r.description ?? "",
  images: r.images,
  status: r.status,
  bedrooms: r.bedrooms ?? undefined,
  bathrooms: r.bathrooms ?? undefined,
  size: text(r.size),
});
export const useProperties = () =>
  useLive(
    "rest/v1/properties?select=slug,title,listing_type,property_type,location,price,description,images,status,bedrooms,bathrooms,size&order=created_at.desc",
    toProperty,
    builtInProperties,
  );

interface NewsRow {
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  cover_image: string | null;
  division: string | null;
  category: NewsCategory;
  published_at: string | null;
  created_at: string;
}
const toNews = (r: NewsRow): NewsPost => ({
  id: r.slug,
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt ?? "",
  category: r.category,
  publishedAt: (r.published_at ?? r.created_at).slice(0, 10),
  divisionId: divisions.some((d) => d.id === r.division) ? (r.division as DivisionId) : undefined,
  coverImage: text(r.cover_image),
  body: (r.body ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean),
});
export const useNews = () =>
  useLive(
    "rest/v1/news_posts?select=slug,title,excerpt,body,cover_image,division,category,published_at,created_at&order=published_at.desc.nullslast,created_at.desc",
    toNews,
    builtInNews,
  );
