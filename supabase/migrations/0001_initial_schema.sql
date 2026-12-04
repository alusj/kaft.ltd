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
