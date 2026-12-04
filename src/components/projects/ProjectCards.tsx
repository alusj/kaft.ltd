import { ImageIcon, MapPin } from "lucide-react";
import { PlaceholderBadge } from "@/components/ui/Section";
import { getDivision } from "@/content/divisions";
import type { Project } from "@/types/content";

export function ProjectCard({ project: p }: { project: Project }) {
  const division = getDivision(p.divisionId);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[6px] border border-line bg-white transition-shadow hover:shadow-[0_24px_48px_-32px_rgb(7_26_43/0.4)]">
      {p.image ? (
        <img src={p.image} alt="" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />
      ) : (
        <div className="flex aspect-[16/10] items-center justify-center bg-mist text-muted">
          <ImageIcon className="h-8 w-8 opacity-40" strokeWidth={1.25} aria-hidden="true" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow text-[0.62rem]" style={{ color: division.accent }}>{division.shortName}</span>
          {p.year && <span className="font-mono text-xs text-muted">{p.year}</span>}
        </div>
        <h3 className="mt-3 text-lg font-semibold leading-snug">{p.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed">{p.summary}</p>
        {p.location && (
          <p className="mt-4 flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="h-4 w-4" aria-hidden="true" /> {p.location}
          </p>
        )}
      </div>
    </article>
  );
}

export function PlaceholderProjectCard({ category }: { category: string }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[6px] border border-dashed border-ink/20 bg-mist/60">
      <div className="flex aspect-[16/10] items-center justify-center border-b border-dashed border-ink/15 text-muted">
        <ImageIcon className="h-8 w-8 opacity-40" strokeWidth={1.25} aria-hidden="true" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow text-muted">{category}</span>
          <PlaceholderBadge />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-ink/70">Project details to be supplied</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          This space is reserved for a verified {category.toLowerCase()} project. It will be published once details are confirmed.
        </p>
      </div>
    </div>
  );
}
