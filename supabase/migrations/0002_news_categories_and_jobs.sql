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
