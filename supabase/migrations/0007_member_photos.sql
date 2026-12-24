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
