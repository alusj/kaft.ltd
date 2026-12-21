// Writes dist/sitemap.xml and appends the Sitemap line to dist/robots.txt.
// Runs after `vite build`. Requires VITE_SITE_URL; skipped otherwise.
import { writeFileSync, appendFileSync } from "node:fs";
import { readEnv } from "./env.mjs";

const siteUrl = readEnv().VITE_SITE_URL?.replace(/\/$/, "");
if (!siteUrl) {
  console.log("[sitemap] VITE_SITE_URL not set — skipping sitemap generation.");
  process.exit(0);
}

const divisionSlugs = ["technologies", "academy", "computer-lab", "entrepreneurship", "real-estate", "construction", "health", "legal"];
const routes = [
  "/", "/about", "/divisions", ...divisionSlugs.map((s) => `/divisions/${s}`),
  "/projects", "/news", "/partnerships", "/join", "/contact",
  "/privacy-policy", "/terms", "/cookie-policy",
];

const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${siteUrl}${r === "/" ? "" : r}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
writeFileSync("dist/sitemap.xml", xml);
appendFileSync("dist/robots.txt", `\nSitemap: ${siteUrl}/sitemap.xml\n`);
console.log(`[sitemap] Wrote ${routes.length} URLs.`);
