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
