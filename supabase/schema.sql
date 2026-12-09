-- schema.sql — the database setup for Khuraak, run once in Supabase's SQL editor.
--
-- SQL is the language databases speak. This file creates ONE table:
-- every user gets one row, and that row holds their whole app state
-- (settings, diary, custom foods) as JSON — the same object app.js already keeps.
-- Simple to start with; later we can split the diary into its own table for reporting.

create table if not exists public.user_data (
  -- the user's id from Supabase Auth; deleting the account deletes their row too
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Who may use the table at all: only signed-in users ("authenticated").
-- Visitors who aren't logged in ("anon") get no access. The policies below then
-- narrow signed-in users down to their own row.
grant select, insert, update, delete on public.user_data to authenticated;

-- Row Level Security (RLS): the most important part.
-- The app's public key is visible to anyone who opens the site, so the DATABASE
-- itself must refuse to show one user's rows to another. These rules say:
-- "you may only see / create / change / delete the row whose user_id is YOUR id".
alter table public.user_data enable row level security;

create policy "Users read their own data" on public.user_data
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users create their own data" on public.user_data
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users update their own data" on public.user_data
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users delete their own data" on public.user_data
  for delete to authenticated using ((select auth.uid()) = user_id);
