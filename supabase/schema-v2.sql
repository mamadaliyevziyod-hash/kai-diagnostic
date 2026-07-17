-- KAI / DECODE — production schema v2
-- Supersedes supabase/schema.sql (companies/assessments) now that real
-- Supabase Auth is wired up. Table names match what's now in use:
-- profiles, diagnoses, answers, reports.
--
-- If your live project still has the old companies/assessments tables,
-- either drop them or leave them unused — this file is additive and safe
-- to run on its own (uses `if not exists` throughout).

create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────
-- profiles — one row per authenticated user (1:1 with auth.users)
-- ─────────────────────────────────────────────────────────────
create table if not exists profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  created_at          timestamptz not null default now(),
  full_name           text,
  phone               text,
  email               text,
  "position"          text,
  brand               text,
  primary_marketplace text,
  revenue             text,
  country             text,
  categories          text[] default '{}',
  marketplaces        text[] default '{}',
  sku_range           text,
  team_range          text,
  warehouse           text,
  channels            text[] default '{}',
  goal                text,
  extra_unlocked      boolean not null default false,
  is_admin            boolean not null default false
);

-- Auto-create an empty profile row the moment someone verifies their email
-- via OTP and a real auth.users row appears, so the app can always assume
-- a profile row exists once a session exists.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- diagnoses — one row per completed (or in-progress) assessment run
-- ─────────────────────────────────────────────────────────────
create table if not exists diagnoses (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  status      text not null default 'in_progress' -- 'in_progress' | 'completed' | 'analyzing' | 'failed'
);

create index if not exists diagnoses_profile_id_idx on diagnoses(profile_id);

-- ─────────────────────────────────────────────────────────────
-- answers — normalized, one row per question per diagnosis
-- ─────────────────────────────────────────────────────────────
create table if not exists answers (
  id            uuid primary key default gen_random_uuid(),
  diagnosis_id  uuid not null references diagnoses(id) on delete cascade,
  section_id    text not null,
  question_id   text not null,
  value         text[] not null,
  created_at    timestamptz not null default now(),
  unique (diagnosis_id, question_id)
);

create index if not exists answers_diagnosis_id_idx on answers(diagnosis_id);

-- ─────────────────────────────────────────────────────────────
-- reports — AI-generated output, one per diagnosis
-- ─────────────────────────────────────────────────────────────
create table if not exists reports (
  id                 uuid primary key default gen_random_uuid(),
  diagnosis_id       uuid not null unique references diagnoses(id) on delete cascade,
  created_at         timestamptz not null default now(),
  health_score       int,
  growth_score       int,
  executive_summary  text,
  category_scores    jsonb default '[]'::jsonb,  -- [{ name, score }]
  profit_leaks       jsonb default '[]'::jsonb,  -- [{ label, amount, note }]
  priority_items     jsonb default '[]'::jsonb,  -- [{ label, impact, effort }]
  roadmap            jsonb default '[]'::jsonb,  -- [{ phase, title, items[] }]
  capital_flow_days  int,
  raw_ai_response    jsonb                       -- full OpenAI response, for debugging/audit
);

-- ─────────────────────────────────────────────────────────────
-- Row Level Security — every table scoped to auth.uid()
-- ─────────────────────────────────────────────────────────────
alter table profiles enable row level security;
alter table diagnoses enable row level security;
alter table answers enable row level security;
alter table reports enable row level security;

create policy "read own profile" on profiles for select to authenticated using (id = auth.uid());
create policy "update own profile" on profiles for update to authenticated using (id = auth.uid());

create policy "read own diagnoses" on diagnoses for select to authenticated using (profile_id = auth.uid());
create policy "create own diagnoses" on diagnoses for insert to authenticated with check (profile_id = auth.uid());
create policy "update own diagnoses" on diagnoses for update to authenticated using (profile_id = auth.uid());

create policy "read own answers" on answers for select to authenticated using (
  diagnosis_id in (select id from diagnoses where profile_id = auth.uid())
);
create policy "write own answers" on answers for insert to authenticated with check (
  diagnosis_id in (select id from diagnoses where profile_id = auth.uid())
);
create policy "update own answers" on answers for update to authenticated using (
  diagnosis_id in (select id from diagnoses where profile_id = auth.uid())
);

create policy "read own reports" on reports for select to authenticated using (
  diagnosis_id in (select id from diagnoses where profile_id = auth.uid())
);
-- No insert/update policy for reports on purpose: only the generate-report
-- Edge Function (using the service role key, which bypasses RLS) is allowed
-- to write reports. Users can never fabricate their own AI results.

-- ─────────────────────────────────────────────────────────────
-- Making someone an admin (run once per admin, in SQL Editor):
--   update profiles set is_admin = true where email = 'you@example.com';
-- That person must have already signed up once (via the app) so their
-- profiles row exists. Admin reads/actions always go through the
-- admin-api Edge Function (service role) — is_admin is never trusted
-- from the browser directly.
-- ─────────────────────────────────────────────────────────────
