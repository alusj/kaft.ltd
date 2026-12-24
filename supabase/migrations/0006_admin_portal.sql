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
