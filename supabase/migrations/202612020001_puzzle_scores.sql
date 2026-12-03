begin;
create table public.puzzle_scores (
  player_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null check (game_id in ('trailhead','beacon-field','letterlift','odd-market')),
  puzzle_date date not null,
  elapsed_seconds integer not null check (elapsed_seconds between 1 and 1296000),
  hint_count integer not null check (hint_count between 0 and 65535 and hint_count <= 1 + elapsed_seconds / 20),
  total_seconds integer generated always as (elapsed_seconds + hint_count * 30) stored,
  player_label text generated always as ('Player ' || upper(left(md5(player_id::text), 8))) stored,
  created_at timestamptz not null default now(),
  primary key (game_id,puzzle_date,player_id)
);
create index puzzle_scores_rank on public.puzzle_scores(game_id,puzzle_date,total_seconds,created_at);
alter table public.puzzle_scores enable row level security;
revoke all on public.puzzle_scores from public, anon, authenticated;
grant select (game_id,puzzle_date,total_seconds,created_at,player_label) on public.puzzle_scores to anon, authenticated;
grant insert (player_id,game_id,puzzle_date,elapsed_seconds,hint_count) on public.puzzle_scores to authenticated;
create policy public_rankings on public.puzzle_scores for select to anon, authenticated using (true);
create policy own_finished_score on public.puzzle_scores for insert to authenticated with check (
  player_id = (select auth.uid()) and puzzle_date between (now() at time zone 'UTC')::date - 13 and (now() at time zone 'UTC')::date
);
create view public.puzzle_personal_bests with (security_invoker = true) as
  select distinct on (game_id, player_label) game_id, player_label, total_seconds, created_at
  from public.puzzle_scores
  order by game_id, player_label, total_seconds, created_at;
revoke all on public.puzzle_personal_bests from public, anon, authenticated;
grant select on public.puzzle_personal_bests to anon, authenticated;
commit;
