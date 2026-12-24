-- Internal operations manual (/ops-manual).
--
-- Run this in the Supabase SQL Editor AFTER supabase/reviews.sql (it reuses
-- public.review_admins for access). It creates an empty table only: the SOP
-- content is kept out of the public GitHub repo and imported from
-- /ops-manual -> "Import file" using the local private/ops-manual.json.
--
-- Only signed-in admins listed in public.review_admins can read or change it.

create table if not exists public.ops_sops (
  code text primary key check (code ~ '^[A-Z]{2,6}-[0-9]{2,3}$'),
  title text not null check (char_length(title) between 1 and 160),
  category text not null check (char_length(category) between 1 and 60),
  owner_role text check (char_length(owner_role) <= 60),
  sort_order integer not null default 0,
  -- purpose, trigger, timeframe, steps[], checks[], templates[{title, body}],
  -- handoff[], related[]
  body jsonb not null default '{}'::jsonb check (jsonb_typeof(body) = 'object' and pg_column_size(body) < 200000),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

create index if not exists ops_sops_order_idx on public.ops_sops (category, sort_order, code);

create or replace function public.ops_sops_touch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

drop trigger if exists ops_sops_touch on public.ops_sops;
create trigger ops_sops_touch
  before insert or update on public.ops_sops
  for each row execute function public.ops_sops_touch();

alter table public.ops_sops enable row level security;

revoke all on table public.ops_sops from anon, authenticated;
grant select, insert, update, delete on table public.ops_sops to authenticated;

drop policy if exists "Admins read SOPs" on public.ops_sops;
create policy "Admins read SOPs" on public.ops_sops
  for select to authenticated
  using (exists (select 1 from public.review_admins where user_id = auth.uid()));

drop policy if exists "Admins add SOPs" on public.ops_sops;
create policy "Admins add SOPs" on public.ops_sops
  for insert to authenticated
  with check (exists (select 1 from public.review_admins where user_id = auth.uid()));

drop policy if exists "Admins change SOPs" on public.ops_sops;
create policy "Admins change SOPs" on public.ops_sops
  for update to authenticated
  using (exists (select 1 from public.review_admins where user_id = auth.uid()))
  with check (exists (select 1 from public.review_admins where user_id = auth.uid()));

drop policy if exists "Admins delete SOPs" on public.ops_sops;
create policy "Admins delete SOPs" on public.ops_sops
  for delete to authenticated
  using (exists (select 1 from public.review_admins where user_id = auth.uid()));
