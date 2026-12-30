-- KAFT website: complete database setup (generated from supabase/migrations/0001-0008).
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run. Run it once.
-- Source of truth stays in supabase/migrations/; regenerate this file if those change.
begin;

-- ===== supabase/migrations/0001_initial_schema.sql =====
-- KAFT Limited — initial schema
-- Public site: may INSERT inquiries / newsletter sign-ups and SELECT published content.
-- Admin dashboard (future): authenticated users listed in public.admins get full access.
-- The browser only ever uses the anon key; the service_role key stays server-side.

create extension if not exists "pgcrypto";

-- ── Admins ────────────────────────────────────────────────────────────────
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'editor' check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ── Inbound: inquiries & newsletter ───────────────────────────────────────
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('general','partnership','service_request','property','course','careers')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) <= 254),
  phone text check (char_length(phone) <= 30),
  organization text check (char_length(organization) <= 160),
  subject text check (char_length(subject) <= 200),
  division text,
  message text not null check (char_length(message) between 10 and 4000),
  details jsonb not null default '{}'::jsonb,
  source_path text,
  status text not null default 'new' check (status in ('new','in_review','responded','closed','spam')),
  created_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 254),
  created_at timestamptz not null default now()
);

-- ── Managed content ───────────────────────────────────────────────────────
create table public.news_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  body text,
  cover_image text,
  division text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (category in ('technology','education','infrastructure','business','real-estate')),
  division text not null,
  summary text,
  body text,
  location text,
  year text,
  images text[] not null default '{}',
  verified boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  division text not null,
  title text not null,
  description text,
  sort_order int not null default 0,
  published boolean not null default true
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  listing_type text not null check (listing_type in ('sale','rent','lease','land')),
  property_type text not null check (property_type in ('residential','commercial','land')),
  location text not null,
  price text,
  description text,
  images text[] not null default '{}',
  status text not null default 'available' check (status in ('available','under_offer','sold','let')),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text,
  level text,
  summary text,
  duration text,
  schedule text,
  fee text,
  certification text,
  enrollment_open boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Row Level Security ────────────────────────────────────────────────────
alter table public.admins enable row level security;
alter table public.inquiries enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.news_posts enable row level security;
alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.properties enable row level security;
alter table public.courses enable row level security;

create policy "admins read admins" on public.admins for select using (public.is_admin());

-- Visitors can submit but never read back
create policy "public submit inquiry" on public.inquiries for insert to anon, authenticated with check (status = 'new');
create policy "admin manage inquiries" on public.inquiries for all using (public.is_admin()) with check (public.is_admin());

create policy "public subscribe" on public.newsletter_subscribers for insert to anon, authenticated with check (true);
create policy "admin manage subscribers" on public.newsletter_subscribers for all using (public.is_admin()) with check (public.is_admin());

-- Published content is public; admins manage everything
create policy "public read news" on public.news_posts for select using (published);
create policy "admin manage news" on public.news_posts for all using (public.is_admin()) with check (public.is_admin());

create policy "public read projects" on public.projects for select using (published and verified);
create policy "admin manage projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());

create policy "public read services" on public.services for select using (published);
create policy "admin manage services" on public.services for all using (public.is_admin()) with check (public.is_admin());

create policy "public read properties" on public.properties for select using (published);
create policy "admin manage properties" on public.properties for all using (public.is_admin()) with check (public.is_admin());

create policy "public read courses" on public.courses for select using (published);
create policy "admin manage courses" on public.courses for all using (public.is_admin()) with check (public.is_admin());

-- ===== supabase/migrations/0002_news_categories_and_jobs.sql =====
-- News categories and job openings, matching src/types/content.ts

alter table public.news_posts
  add column if not exists category text not null default 'announcement'
    check (category in ('announcement','division-update','academy','insight'));

create table public.job_openings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  division text,
  location text not null,
  type text not null check (type in ('full-time','part-time','contract','internship','volunteer')),
  summary text,
  responsibilities text[] not null default '{}',
  requirements text[] not null default '{}',
  closing_date date,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.job_openings enable row level security;

create policy "public read open jobs" on public.job_openings for select
  using (published and (closing_date is null or closing_date >= current_date));
create policy "admin manage jobs" on public.job_openings for all using (public.is_admin()) with check (public.is_admin());

-- ===== supabase/migrations/0003_submission_protection.sql =====
-- Server-side protection for public form submissions.
-- The browser can only INSERT into these tables (see 0001); these checks
-- run inside the database, so they cannot be bypassed from the client.

-- Basic shape checks
alter table public.inquiries
  add constraint inquiries_email_format check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  add constraint inquiries_details_size check (pg_column_size(details) <= 4096);

alter table public.newsletter_subscribers
  add constraint newsletter_email_format check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$');

create index if not exists inquiries_email_created_idx on public.inquiries (email, created_at desc);
create index if not exists inquiries_created_idx on public.inquiries (created_at desc);

-- Rate limiting: at most 5 inquiries per email per hour, and 60 inquiries
-- per minute site-wide (a flood guard). The client shows a friendly message
-- when it sees "rate_limited".
create or replace function public.enforce_inquiry_rate_limit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.email := lower(trim(new.email));
  new.status := 'new';

  if (select count(*) from public.inquiries
      where email = new.email and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  if (select count(*) from public.inquiries
      where created_at > now() - interval '1 minute') >= 60 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists inquiries_rate_limit on public.inquiries;
create trigger inquiries_rate_limit
  before insert on public.inquiries
  for each row execute function public.enforce_inquiry_rate_limit();

create or replace function public.normalize_subscriber()
returns trigger language plpgsql as $$
begin
  new.email := lower(trim(new.email));
  return new;
end;
$$;

drop trigger if exists newsletter_normalize on public.newsletter_subscribers;
create trigger newsletter_normalize
  before insert on public.newsletter_subscribers
  for each row execute function public.normalize_subscriber();

-- Visitors must never be able to read, change or delete submissions.
revoke select, update, delete on public.inquiries from anon;
revoke select, update, delete on public.newsletter_subscribers from anon;

-- ===== 0004_community.sql =====
create table public.division_directory (
 slug text primary key check(slug ~ '^[a-z0-9-]{1,70}$'),
 title text not null, summary text not null, lead text not null default '',
 icon text not null, status text not null check(status in ('Active','In planning','Coming soon','In development'))
);
create table public.join_requests (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 2 and 100),
 email text not null check(email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' and length(email)<=254),
 division text not null check(length(division) between 1 and 100),
 answers jsonb not null check(jsonb_typeof(answers)='object' and length(answers::text)<16000 and answers ?& array['Skills','Motivation','Learning goals']),
 consent boolean not null check(consent),
 status text not null default 'Pending' check(status in ('Pending','Under review','On hold','Approved','Declined','Archived')),
 created_at timestamptz not null default now()
);
create index join_email_time on public.join_requests(lower(email),created_at);
create table public.team_members (
 id uuid primary key default gen_random_uuid(),
 name text not null, position text not null default 'Community member', division text not null default '',
 category text not null default 'Community', bio text not null default '',
 photo text not null default '' check(length(photo)<450000 and (photo='' or photo like 'data:image/jpeg;base64,%')),
 links text[] not null default '{}', skills text not null default '', joined date,
 priority integer not null default 100, featured boolean not null default false,
 active boolean not null default true, published boolean not null default false,
 consent boolean not null default false, check(not published or (consent and active))
);
-- Keep the link to the private request off the public profile.
alter table public.join_requests add column member_id uuid unique references public.team_members(id);
insert into public.team_members(name,position,category,priority,featured)
 values ('Alusine Sulaiman Kamara','Founder','Leadership',1,true);

alter table public.team_members enable row level security;
alter table public.join_requests enable row level security;
alter table public.division_directory enable row level security;
revoke all on public.team_members, public.join_requests, public.division_directory from anon,authenticated;
grant select on public.team_members,public.division_directory to anon,authenticated;
grant insert,update on public.team_members,public.division_directory to authenticated;
grant insert(name,email,division,answers,consent) on public.join_requests to anon,authenticated;
grant select,update(status) on public.join_requests to authenticated;
grant select on public.admins to authenticated;
create policy directory_read on public.division_directory for select to anon,authenticated using(true);
create policy team_read on public.team_members for select to anon,authenticated using(active and published);
create policy request_submit on public.join_requests for insert to anon,authenticated with check(status='Pending' and consent);
do $$
declare target text;
begin
 foreach target in array array['team_members','join_requests','division_directory'] loop
 execute format('create policy editors on public.%I for all to authenticated using (exists(select 1 from public.admins where user_id=(select auth.uid()) and role in (''owner'',''editor'')))',target);
 end loop;
end $$;
create function public.review_membership() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
   new.email:=lower(trim(new.email));
   perform pg_advisory_xact_lock(hashtext(new.email));
   if exists(select 1 from public.join_requests where lower(email)=new.email and created_at>now()-interval '10 minutes') then
     raise exception 'rate_limited';
   end if;
 elsif new.status='Approved' and old.member_id is null then
   insert into public.team_members(name,division,joined) values(new.name,new.division,current_date) returning id into new.member_id;
 end if;
 return new;
end $$;
revoke execute on function public.review_membership() from public,anon,authenticated;
create trigger membership_review before insert or update of status on public.join_requests for each row execute function public.review_membership();

-- ===== 0005_api_access.sql =====
-- Explicit Data API privileges for projects with automatic grants disabled.
grant select on public.news_posts,public.projects,public.services,public.properties,public.courses,public.job_openings to anon, authenticated;
grant insert on public.inquiries,public.newsletter_subscribers to anon,authenticated;
grant select,update on public.inquiries,public.newsletter_subscribers to authenticated;
revoke execute on function public.enforce_inquiry_rate_limit(), public.normalize_subscriber() from public,anon,authenticated;


-- ===== 0006_admin_portal.sql =====
-- KAFT admin portal: owners manage the admin team, editors manage site content.
-- For a project that already has 0001–0005. Paste into Supabase > SQL Editor and run once.

-- ── Roles ─────────────────────────────────────────────────────────────────
create or replace function public.is_editor()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()) and role in ('owner', 'editor'));
$$;

create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()) and role = 'owner');
$$;

-- ── Admin team, managed by owners from the website ────────────────────────
create or replace function public.admin_list()
returns table (user_id uuid, email text, role text, created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_owner() then
    raise exception 'owner_only' using errcode = '42501';
  end if;
  return query
    select a.user_id, u.email::text, a.role, a.created_at
    from public.admins a join auth.users u on u.id = a.user_id
    order by a.created_at;
end $$;

-- Adds or changes an admin by sign-in email. Returns 'saved', or 'no_account' when
-- nobody has signed up with that email yet (the website then creates the account).
create or replace function public.admin_save(p_email text, p_role text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
  existing text;
begin
  if not public.is_owner() then
    raise exception 'owner_only' using errcode = '42501';
  end if;
  if p_role not in ('owner', 'editor') then
    raise exception 'invalid_role' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('kaft_admins'));
  select id into target from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if target is null then
    return 'no_account';
  end if;
  select a.role into existing from public.admins a where a.user_id = target;
  if existing = 'owner' and p_role <> 'owner'
     and (select count(*) from public.admins where role = 'owner') <= 1 then
    raise exception 'last_owner' using errcode = '22023';
  end if;
  insert into public.admins (user_id, role) values (target, p_role)
  on conflict (user_id) do update set role = excluded.role;
  return 'saved';
end $$;

create or replace function public.admin_remove(p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner() then
    raise exception 'owner_only' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtext('kaft_admins'));
  if (select role from public.admins where user_id = p_user_id) = 'owner'
     and (select count(*) from public.admins where role = 'owner') <= 1 then
    raise exception 'last_owner' using errcode = '22023';
  end if;
  delete from public.admins where user_id = p_user_id;
end $$;

revoke execute on function public.is_editor(), public.is_owner(), public.admin_list(),
  public.admin_save(text, text), public.admin_remove(uuid) from public, anon;
grant execute on function public.is_editor(), public.is_owner(), public.admin_list(),
  public.admin_save(text, text), public.admin_remove(uuid) to authenticated;

-- ── Content edited from the admin portal ──────────────────────────────────
alter table public.properties
  add column if not exists bedrooms integer check (bedrooms between 0 and 100),
  add column if not exists bathrooms integer check (bathrooms between 0 and 100),
  add column if not exists size text;
alter table public.courses
  add column if not exists format text,
  add column if not exists sort_order integer not null default 100;

-- Pictures are stored as https links or small JPEGs made by the admin page.
alter table public.projects drop constraint if exists projects_images_size;
alter table public.properties drop constraint if exists properties_images_size;
alter table public.news_posts drop constraint if exists news_cover_size;
alter table public.projects add constraint projects_images_size
  check (cardinality(images) <= 6 and length(array_to_string(images, '')) < 3000000) not valid;
alter table public.properties add constraint properties_images_size
  check (cardinality(images) <= 6 and length(array_to_string(images, '')) < 3000000) not valid;
alter table public.news_posts add constraint news_cover_size
  check (cover_image is null or length(cover_image) < 600000) not valid;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;

do $$
declare target text;
begin
  foreach target in array array['news_posts', 'projects', 'properties', 'courses'] loop
    execute format('drop trigger if exists touch_updated_at on public.%I', target);
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()', target);
  end loop;
end $$;

-- Editors write; the public pages keep reading only what is published.
grant insert, update, delete on public.news_posts, public.projects, public.properties, public.courses
  to authenticated;

-- The Academy programs that were written into the website, so they can be edited here.
insert into public.courses (slug, title, category, level, summary, published, sort_order) values
  ('computer-literacy', 'Computer Literacy & Digital Skills', 'Digital foundations', 'Beginner', 'Confident everyday use of computers, files, email, the internet and online safety.', true, 10),
  ('office-productivity', 'Microsoft Office & Productivity Tools', 'Digital foundations', 'Beginner', 'Word, Excel, PowerPoint and the productivity tools used in study and work.', true, 20),
  ('hardware', 'Hardware Maintenance & Troubleshooting', 'Digital foundations', 'Beginner – Intermediate', 'Assembling, maintaining and diagnosing computers and common hardware faults.', true, 30),
  ('programming', 'Programming Fundamentals', 'Software & development', 'Beginner', 'Core programming concepts, problem solving and writing your first real programs.', true, 40),
  ('web-mobile', 'Web & Mobile Development', 'Software & development', 'Intermediate', 'Building responsive websites, web applications and mobile apps.', true, 50),
  ('networking', 'Networking & System Administration', 'Infrastructure & security', 'Intermediate', 'Designing, configuring and maintaining computer networks and servers.', true, 60),
  ('cybersecurity', 'Cybersecurity Fundamentals', 'Infrastructure & security', 'Beginner – Intermediate', 'Common threats, safe practices and the basics of protecting systems and data.', true, 70),
  ('graphic-design', 'Graphic Design & Digital Creativity', 'Creative & emerging tech', 'Beginner', 'Visual design principles and tools for print, social media and brand work.', true, 80),
  ('ai', 'AI & Emerging Technologies', 'Creative & emerging tech', 'Intermediate', 'A practical introduction to artificial intelligence and how to use it responsibly.', true, 90),
  ('professional', 'Professional & Entrepreneurship Skills', 'Professional growth', 'All levels', 'Workplace skills, communication and the foundations of starting a business.', true, 100)
on conflict (slug) do nothing;


-- ===== 0007_member_photos.sql =====
-- KAFT team cards: up to 4 more photos under each member's profile photo.
-- For a project that already has 0001–0006. Paste into Supabase > SQL Editor and run once.

alter table public.team_members add column if not exists photos text[] not null default '{}';

alter table public.team_members drop constraint if exists team_members_photos_check;
alter table public.team_members add constraint team_members_photos_check check (
  cardinality(photos) <= 4
  and length(array_to_string(photos, '')) < 1600000
  and (
    cardinality(photos) = 0
    or array_to_string(photos, '|') ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+(\|data:image/jpeg;base64,[A-Za-z0-9+/=]+)*$'
  )
);

-- ===== supabase/migrations/0008_form_emails.sql =====
-- Emails for every website form (see supabase/functions/form-emails).
--
-- After each new inquiry, join request or newsletter sign-up, the database asks the
-- form-emails function to send the confirmation and the team copy. The function marks the
-- row with emailed_at. A job every 10 minutes asks again for any row from the last day that
-- still has no emailed_at (for example if Resend was briefly down).
--
-- Before running: deploy the form-emails function and set its RESEND_API_KEY secret.
-- Then set the function's address below (Project URL + /functions/v1/form-emails).
-- Safe to run more than once.

create extension if not exists pg_net with schema extensions;

-- 1. Which rows have been emailed. Existing rows count as done, so nobody who wrote
--    before today gets a surprise email.
alter table public.inquiries add column if not exists emailed_at timestamptz;
alter table public.join_requests add column if not exists emailed_at timestamptz;
alter table public.newsletter_subscribers add column if not exists emailed_at timestamptz;
update public.inquiries set emailed_at = created_at where emailed_at is null and created_at < now() - interval '1 hour';
update public.join_requests set emailed_at = created_at where emailed_at is null and created_at < now() - interval '1 hour';
update public.newsletter_subscribers set emailed_at = created_at where emailed_at is null and created_at < now() - interval '1 hour';

-- Visitors can't set it themselves (inquiries and newsletter allow a table-wide insert).
create or replace function public.clear_emailed_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.emailed_at := null;
  return new;
end;
$$;
drop trigger if exists clear_emailed_at on public.inquiries;
create trigger clear_emailed_at before insert on public.inquiries for each row execute function public.clear_emailed_at();
drop trigger if exists clear_emailed_at on public.join_requests;
create trigger clear_emailed_at before insert on public.join_requests for each row execute function public.clear_emailed_at();
drop trigger if exists clear_emailed_at on public.newsletter_subscribers;
create trigger clear_emailed_at before insert on public.newsletter_subscribers for each row execute function public.clear_emailed_at();

-- 2. Where the function lives. One row; only the database itself can read it.
create table if not exists public.form_email_settings (
  id boolean primary key default true check (id),
  function_url text not null check (function_url like 'https://%/functions/v1/form-emails')
);
alter table public.form_email_settings enable row level security;
revoke all on public.form_email_settings from anon, authenticated;

-- 3. Ask the function to send, right after each new row.
create or replace function public.request_form_email(target text, row_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  endpoint text;
begin
  select function_url into endpoint from public.form_email_settings where id;
  if endpoint is null then
    return;
  end if;
  perform net.http_post(
    url := endpoint,
    body := jsonb_build_object('table', target, 'id', row_id),
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 10000
  );
exception when others then
  -- Never block a submission because of email; the retry job picks it up.
  raise warning 'request_form_email: %', sqlerrm;
end;
$$;
revoke execute on function public.request_form_email(text, uuid) from public, anon, authenticated;

create or replace function public.queue_form_email()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.request_form_email(tg_table_name, new.id);
  return null;
end;
$$;
revoke execute on function public.queue_form_email() from public, anon, authenticated;

drop trigger if exists queue_form_email on public.inquiries;
create trigger queue_form_email after insert on public.inquiries for each row execute function public.queue_form_email();
drop trigger if exists queue_form_email on public.join_requests;
create trigger queue_form_email after insert on public.join_requests for each row execute function public.queue_form_email();
drop trigger if exists queue_form_email on public.newsletter_subscribers;
create trigger queue_form_email after insert on public.newsletter_subscribers for each row execute function public.queue_form_email();

-- 4. Retry: every 10 minutes, ask again for rows from the last day that weren't emailed.
create or replace function public.retry_form_emails()
returns integer language plpgsql security definer set search_path = '' as $$
declare
  r record;
  n integer := 0;
begin
  for r in
    select 'inquiries' as t, id from public.inquiries
      where emailed_at is null and created_at between now() - interval '1 day' and now() - interval '2 minutes'
    union all
    select 'join_requests', id from public.join_requests
      where emailed_at is null and created_at between now() - interval '1 day' and now() - interval '2 minutes'
    union all
    select 'newsletter_subscribers', id from public.newsletter_subscribers
      where emailed_at is null and created_at between now() - interval '1 day' and now() - interval '2 minutes'
    limit 50
  loop
    perform public.request_form_email(r.t, r.id);
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke execute on function public.retry_form_emails() from public, anon, authenticated;

do $$
begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'retry-form-emails';
  perform cron.schedule('retry-form-emails', '*/10 * * * *', 'select public.retry_form_emails()');
exception when others then
  raise notice 'pg_cron not available, so no retry job: %', sqlerrm;
end $$;

commit;
