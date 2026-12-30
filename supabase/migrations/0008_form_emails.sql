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
