import { useLocation } from "react-router";
import { site } from "@/config/site";

interface SeoProps {
  title?: string;
  description?: string;
  image?: string;
  type?: "website" | "article";
  noIndex?: boolean;
}

/**
 * Per-page metadata. React hoists <title>, <meta> and <link> rendered
 * anywhere in the tree into <head>.
 */
export function Seo({ title, description = site.description, image = "/og-image.svg", type = "website", noIndex }: SeoProps) {
  const { pathname } = useLocation();
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name} — ${site.tagline}`;
  const canonical = site.url ? `${site.url}${pathname === "/" ? "" : pathname}` : undefined;
  const imageUrl = site.url && image.startsWith("/") ? `${site.url}${image}` : image;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {canonical && <link rel="canonical" href={canonical} />}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      {canonical && <meta property="og:url" content={canonical} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
    </>
  );
}
