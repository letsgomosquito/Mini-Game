-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Creates the public leaderboard tables for Sudoku and Canyon Dash. Safe to run again.
-- Anyone can read scores and add new ones, but nobody can edit or delete them with the public key.

create table if not exists public.scores (
  id         bigint generated always as identity primary key,
  name       text        not null check (char_length(btrim(name)) between 1 and 20),
  level      text        not null check (level in ('easy', 'medium', 'hard', 'expert')),
  seconds    integer     not null check (seconds between 20 and 86400),
  hints      integer     not null default 0 check (hints between 0 and 81),
  ended_at   timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists scores_level_rank on public.scores (level, seconds, hints);

alter table public.scores enable row level security;

drop policy if exists "Anyone can read scores" on public.scores;
create policy "Anyone can read scores"
  on public.scores for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can add a score" on public.scores;
create policy "Anyone can add a score"
  on public.scores for insert
  to anon, authenticated
  with check (ended_at <= now() + interval '5 minutes');

-- No update or delete policies: scores can't be changed or removed with the public key.
-- To remove a bad entry, delete it yourself in Dashboard → Table Editor → scores.

-- ---------------------------------------------------------------------------
-- Canyon Dash leaderboard
-- ---------------------------------------------------------------------------
create table if not exists public.runner_scores (
  id         bigint generated always as identity primary key,
  name       text        not null check (char_length(btrim(name)) between 1 and 20),
  score      integer     not null check (score between 1 and 10000000),
  distance   integer     not null check (distance between 0 and 1000000),
  gems       integer     not null check (gems between 0 and 100000 and gems <= distance),
  ended_at   timestamptz not null,
  created_at timestamptz not null default now(),
  check (score = distance + gems * 10)
);

create index if not exists runner_scores_rank on public.runner_scores (score desc);

alter table public.runner_scores enable row level security;

drop policy if exists "Anyone can read runner scores" on public.runner_scores;
create policy "Anyone can read runner scores"
  on public.runner_scores for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can add a runner score" on public.runner_scores;
create policy "Anyone can add a runner score"
  on public.runner_scores for insert
  to anon, authenticated
  with check (ended_at <= now() + interval '5 minutes');
