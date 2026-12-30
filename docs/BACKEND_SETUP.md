# Connecting the KAFT website forms to a database

Every form on the site (contact, partnerships, division inquiries, Computer Lab service requests,
Academy enrollment, property inquiries, careers and the newsletter) saves into a Supabase database.
Until it is connected, forms only pretend to work in development and show "not available yet" on the live site.

Allow about 15 minutes. Steps 1–4 are required; step 6 (email alerts) is strongly recommended.

> **Keep KAFT separate.** Create a new Supabase project for KAFT. Do not reuse the KunThai,
> OMASTA or other existing projects.

---

## 1. Create the Supabase project

1. Go to <https://supabase.com/dashboard> and click **New project**.
2. Choose the organization, name it **KAFT Website**, and pick the region closest to most visitors.
3. Click **Generate a password** and save it in your password manager. You only need it for step 2 (option B).
4. Click **Create new project** and wait a minute or two.

Supabase's free plan limits how many active projects you can have. If it won't let you create one,
pause a project you no longer use, create a separate organization for KAFT, or upgrade that organization.

## 2. Create the tables and security rules

**Option A — in the browser (simplest).** Open **SQL Editor → New query**. Paste the full contents of each file
below, click **Run**, and wait for "Success" before moving to the next one. Run them **in this order**:

1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_news_categories_and_jobs.sql`
3. `supabase/migrations/0003_submission_protection.sql`

**Option B — with the Supabase CLI** (already installed on this computer), from the project folder:

```bash
supabase link --project-ref YOUR_PROJECT_REF
```

```bash
supabase db push
```

The project ref is the ID in your dashboard URL (`supabase.com/dashboard/project/<ref>`). `link` asks for the database password from step 1.

## 3. Copy the two public values

Open **Project Settings → API Keys** (on older dashboards: **Project Settings → API**) and copy:

| Value | Where | Looks like |
|---|---|---|
| Project URL | Project Settings → Data API (or API) | `https://abcdefgh.supabase.co` |
| Public key | the **anon / public** or **publishable** key | `eyJ…` or `sb_publishable_…` |

**Never use the `service_role` or `sb_secret_…` key in the website.** It bypasses every security rule.
The check in step 4 refuses to run if you paste it by mistake.

## 4. Add them to the website and check

Create a file named `.env.local` in the project folder (it is already excluded from Git):

```
VITE_SUPABASE_URL=https://abcdefgh.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

Then run:

```bash
npm run check:backend
```

You should see four green ticks, ending with "All checks passed". To also send one real test inquiry:

```bash
npm run check:backend -- --write
```

Then open **Table Editor → inquiries** in Supabase. You should see "Website connection test"; delete it.
Restart `npm run dev` after changing `.env.local`.

## 5. Add the same values to Vercel

In Vercel: **Project → Settings → Environment Variables**, add `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` for Production (and Preview if you use it), then **redeploy**.
Values starting with `VITE_` are built into the site, so a redeploy is required after any change.

## 6. Form emails: confirmations and department copies (recommended)

Without this, submissions are saved but nobody is told. The `form-emails` function sends two emails for
every inquiry, join request and newsletter sign-up:

- a branded confirmation to the person who sent the form, from the department that handles it
  (for example `KAFT Partnerships <partnerships@mail.kaftltd.com>`), with Reply-To that department's inbox;
- a copy of the full submission to the department's inbox on kaftltd.com, with Reply-To the sender.

| Form | Sent from | Replies and team copy go to |
| --- | --- | --- |
| Contact (general) | KAFT Info | info@kaftltd.com |
| Partnerships page | KAFT Partnerships | partnerships@kaftltd.com |
| Careers interest | KAFT Careers | careers@kaftltd.com |
| Join KAFT (community) | KAFT Community | community@kaftltd.com |
| Academy: register interest | KAFT Academy | academy@kaftltd.com |
| Computer lab: service request | KAFT Computer Lab Support | support@kaftltd.com |
| Technologies: project inquiry | KAFT Technologies | technologies@kaftltd.com |
| Entrepreneurship: business support | KAFT Entrepreneurship | business@kaftltd.com |
| Real estate: property inquiry | KAFT Real Estate | realestate@kaftltd.com |
| Construction: project inquiry | KAFT Construction | construction@kaftltd.com |
| Newsletter sign-up | KAFT News | info@kaftltd.com (no team copy) |

Mail to kaftltd.com is received by Zoho Mail. An inbox that isn't an alias in Zoho yet falls back to
info@kaftltd.com (set `READY_INBOXES` once you add it, and update `readyInboxes` in
`src/config/departments.ts` so the division page shows it too).

The confirmation never repeats what the sender typed, so nobody can use the form to send their own words
to someone else from a KAFT address.

1. In Resend, create an API key with **Sending access** for `mail.kaftltd.com`.
2. Supabase → **Edge Functions → Deploy a new function → Via editor**, name it `form-emails`, paste
   `supabase/functions/form-emails/index.ts`, turn off **Verify JWT**, deploy.
3. Edge Functions → **Secrets**: add `RESEND_API_KEY`. Optional: `READY_INBOXES`, e.g.
   `info,support,partnerships,careers,academy,community`.
4. SQL Editor: run `supabase/migrations/0008_form_emails.sql`, then save the function's address:

   ```sql
   insert into public.form_email_settings (function_url)
   values ('https://<project-ref>.supabase.co/functions/v1/form-emails')
   on conflict (id) do update set function_url = excluded.function_url;
   ```

5. Send a test through any form and check both inboxes.

The API key lives only in Supabase's secrets, never in the website code. Submissions from before step 4 are
marked as already emailed, so earlier visitors get nothing.

## 7. Recommended security settings

- **Authentication → Sign In / Providers:** turn off **Allow new users to sign up** for this staff-only dashboard.
  (Signing up grants nothing anyway, because only users listed in `public.admins` can see submissions.)
- Only share dashboard access with people who need to read inquiries.

## Reading submissions today

For a fresh project run the complete setup script. For an existing KAFT project with migrations 0001–0003 installed, run `supabase/migrations/0004_community.sql`, `0005_api_access.sql` and then `0006_admin_portal.sql`. For a project that already has 0005, run `0006_admin_portal.sql`, then `0007_member_photos.sql` (extra team photos). Never use an unrelated project.

The first owner: create a staff account with an email and password in Supabase Authentication, then in the SQL Editor run
`insert into public.admins (user_id, role) select id, 'owner' from auth.users where lower(email) = lower('you@example.com') on conflict (user_id) do update set role = 'owner';`.
Sign in at `/admin`. The session lasts while the browser tab stays open.

After that, owners manage admins from **Admins** in `/admin`: add an email as Owner or Editor, change a role, or remove access. At least one owner always stays. If the person has no account yet, the page creates one with a temporary password the owner chooses. That needs the `admin-create-account` Edge Function: **Edge Functions → Deploy a new function → Via editor**, name it `admin-create-account`, paste `supabase/functions/admin-create-account/index.ts`, and turn off **Verify JWT** (the function checks the caller's session and owner role itself). New admins change their password under **Your account**.

- **News, Projects, Properties and Courses** are edited in `/admin` and appear on the website as soon as they are saved and published. Projects also need **Verified**. Pictures are resized in the browser and stored with the record.

- **Join requests** lets you review membership requests. First approval creates a private profile. Later status changes leave the profile alone.
- **Team** lets you add existing members and edit profiles. Confirm permission and check Publish to make a profile visible. Clear Active to archive it. The founder record starts private. Only publish it with permission.
- **Divisions** controls the public directory. New divisions use a generic detail page. Existing specialist forms become available when their division is active.
- **Invest** uses the partnership form with Investors selected.

For other submissions use **Table Editor**:

- `inquiries` lists contact, service and partnership submissions. `type` says which form it came from, and `details` holds division-specific
  answers (device, program, property, partner type …). Update `status` as you handle them
  (`new` → `in_review` → `responded` → `closed`, or `spam`).
- `newsletter_subscribers` lists sign-ups.

## What protects the database

Checked automatically by `npm run test:db`, which runs the migrations in a local test database:

- Visitors can **submit** but can never read, change or delete submissions or subscriber emails.
- Invalid emails, very short messages, unknown form types and oversized extra data are rejected.
- At most 5 inquiries per email address per hour, and 60 per minute across the whole site.
- Visitors only see published news, open jobs and verified projects.
- Only users in `public.admins` can read or manage submissions.
