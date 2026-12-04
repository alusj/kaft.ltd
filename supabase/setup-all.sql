-- KAFT website: complete database setup (generated from supabase/migrations/0001-0003).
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

commit;
