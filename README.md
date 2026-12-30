# KAFT Limited — Corporate Website

React 19 · Vite 6 · TypeScript · Tailwind CSS 4 · Lucide icons. Deploys to Vercel as a static SPA.

## Run

```bash
npm install
cp .env.example .env.local   # fill in only confirmed public details
npm run dev                  # http://localhost:5173
npm run build                # typecheck + production build + sitemap
```

Without a form backend configured, forms **simulate success in development** and show a
"not available yet" message in production.

## Structure

```
src/
  config/        site.ts (company info from env), navigation.ts
  content/       divisions, projects (verified only), partner types — static today, CMS-ready
  types/         shared content types (mirror supabase/migrations)
  services/      api.ts (Supabase REST / form endpoint), inquiries.ts
  lib/           validation, utils (cn, WhatsApp links)
  hooks/         useReveal (scroll animations, reduced-motion aware)
  components/
    brand/       Logo, DivisionIcon, SocialIcon
    layout/      Header (mega menu + mobile drawer), Footer, PageHeader, SiteLayout
    ui/          Button, Field (accessible inputs), Section heading
    forms/       InquiryForm (contact/partnership/service/property/course), NewsletterForm
    seo/         Seo (title, description, canonical, Open Graph, Twitter)
    art/         HeroComposition (code-drawn visuals; accepts real photos)
  features/home/ homepage sections
  pages/         route components (lazy-loaded except Home)
supabase/migrations/  schema + Row Level Security for inquiries, newsletter,
                      news, projects, services, properties, courses, admins
```

## Editing company information

Confirmed company and contact details (company number, registered office, email, phone,
WhatsApp, founder) live in `src/config/site.ts`, taken from the NIB certificates and NRA tax
clearance; matching structured data is in `index.html`, so update both if anything changes.
`VITE_*` variables (see `.env.example`) override the contact defaults; social links are
env-only and hidden when blank. Do not add unconfirmed details, and do not publish the
certificate PDFs themselves: the site points to obrsnib.org/verify and offers documents on request.

- **Projects**: add verified entries to `src/content/projects.ts`; placeholders disappear automatically.
- **Divisions**: audiences, grouped services, process steps and the header call to action live in
  `src/content/divisions.ts`. Each division page = shared sections (`src/features/divisions/DivisionSections.tsx`)
  + its own module in `src/features/divisions/modules/` (registered in `src/pages/DivisionPage.tsx`).
- **Academy programs**: `src/content/courses.ts`. Leave `schedule`, `duration`, `format` and `certification`
  unset until confirmed (shown as "To be announced"); set `enrollmentOpen: true` to switch the button to "Enroll now".
- **News**: add posts to `src/content/news.ts` (newest first). Each gets a page at `/news/<slug>`;
  body is a list of paragraphs, and a paragraph starting with `## ` becomes a subheading.
- **Jobs**: add open roles to `src/content/jobs.ts`; remove them when they close.
  Without roles, Careers shows an empty state and the expression-of-interest form.
- **Property listings**: add real listings to `src/content/properties.ts` with images in `public/images/properties/`.
  Filters, cards and the "Inquire" flow (prefills the form with the property) activate automatically.
- **Photography**: pass images to `<HeroComposition images={{ built, network, global }} />`
  and set `image` on divisions. Use optimized WebP/AVIF under `public/images/`.
- **Social preview image**: replace `public/og-image.svg` with a 1200×630 PNG/JPG
  (most social networks don't render SVG) and update the default in `Seo.tsx`.

## Backend (forms)

Step-by-step guide: [docs/BACKEND_SETUP.md](docs/BACKEND_SETUP.md). In short:

1. Create a new Supabase project for KAFT and run the three files in `supabase/migrations/` in order.
2. Put `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` (and in Vercel), then `npm run check:backend`.
3. Recommended: deploy `supabase/functions/form-emails` and run migration 0008 so every form sends a confirmation and a department copy (docs/BACKEND_SETUP.md, step 6).
4. **Never** put the `service_role` / secret key in any `VITE_*` variable.
5. To grant dashboard access later, insert the user's id into `public.admins`.

`npm run test:db` runs the migrations in a local in-memory Postgres and checks every security rule.

## Deploy (Vercel)

Import the repo, add the env vars, deploy. `vercel.json` handles SPA rewrites,
security headers and long-term asset caching. Set `VITE_SITE_URL` to enable canonical
URLs and `sitemap.xml`.

## Future modules

Mount as separate route trees in `src/App.tsx` so they stay isolated from the marketing site:
`/learn/*` (online learning, enrollment), `/shop/*` (equipment), `/properties/*` (marketplace),
`/support/*` (customer portal), `/portal/*` (client dashboard), `/admin/*` (staff dashboard).
The content types and database tables are already shaped for these.
