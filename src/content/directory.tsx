import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { divisions } from "./divisions";
import { connected, request, type Entry } from "@/services/community";
export const defaults: Entry[] = [
  ...divisions.map((d) => ({
    slug: d.slug,
    title: d.shortName,
    summary: d.summary,
    lead: "",
    icon: d.id,
    status: d.id === "technologies" ? "Active" : d.id === "real-estate" ? "In planning" : "Coming soon",
  })),
  {
    slug: "health",
    title: "Health",
    summary: "Health education, community wellbeing and healthcare technology.",
    lead: "",
    icon: "health",
    status: "Coming soon",
  },
  {
    slug: "legal",
    title: "Legal",
    summary: "Legal guidance for individuals, businesses and institutions.",
    lead: "",
    icon: "legal",
    status: "Coming soon",
  },
];
function build(rows: Entry[]) {
  const all = new Map(defaults.map((d) => [d.slug, d]));
  rows.forEach((d) => all.set(d.slug, d));
  return Array.from(all.values(), (d, i) => {
    const original = divisions.find((x) => x.slug === d.slug);
    return {
      ...d,
      id: original?.id ?? d.slug,
      shortName: d.title,
      name: original?.shortName === d.title ? original.name : "KAFT " + d.title,
      index: String(i + 1).padStart(2, "0"),
      accent: original?.accent ?? (d.slug === "health" ? "#098474" : "#ad8030"),
    };
  });
}
const Loading = createContext(false);
export const useDirectoryLoading = () => useContext(Loading);
const Directory = createContext(build([]));
export const useDirectory = () => useContext(Directory);
export function DirectoryProvider({ children }: { children: ReactNode }) {
  const [loading, wait] = useState(connected);
  const [items, set] = useState(() => build([]));
  useEffect(() => {
    if (!connected) return;
    let current = true;
    const refresh = () =>
      request<Entry[]>("rest/v1/division_directory?order=slug")
        .then((rows) => {
          if (current) set(build(rows));
        })
        .catch(() => {})
        .finally(() => {
          if (current) wait(false);
        });
    refresh();
    window.addEventListener("directory-change", refresh);
    return () => {
      current = false;
      window.removeEventListener("directory-change", refresh);
    };
  }, []);
  return (
    <Loading.Provider value={loading}>
      <Directory.Provider value={items}>{children}</Directory.Provider>
    </Loading.Provider>
  );
}
