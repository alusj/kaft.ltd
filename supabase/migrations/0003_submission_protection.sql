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
