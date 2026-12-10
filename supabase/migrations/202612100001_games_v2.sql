begin;

-- Expand allowed game IDs in game_progress while keeping legacy entries valid.
alter table public.game_progress drop constraint if exists game_progress_game_id_check;
alter table public.game_progress add constraint game_progress_game_id_check check (
  game_id in (
    'trailhead', 'beacon-field', 'letterlift', 'odd-market',
    'apex-circuit', 'slingshot-orbit', 'signal-yard', 'icebound', 'echo-sweep', 'clockwork-forge'
  )
);

-- Unified leaderboard table supporting both high-score and lowest-time/stroke games
-- across Daily seeded challenges and Endless/Arcade modes.
create table if not exists public.game_scores (
  player_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null check (
    game_id in (
      'apex-circuit', 'slingshot-orbit', 'signal-yard', 'icebound', 'echo-sweep', 'clockwork-forge'
    )
  ),
  mode text not null default 'daily' check (mode in ('daily', 'endless')),
  puzzle_date date not null,
  primary_score integer not null check (primary_score >= 0 and primary_score <= 1000000000),
  sort_dir text not null check (
    (game_id in ('apex-circuit', 'slingshot-orbit', 'icebound') and sort_dir = 'asc')
    or
    (game_id in ('signal-yard', 'echo-sweep', 'clockwork-forge') and sort_dir = 'desc')
  ),
  display_metric text not null check (char_length(display_metric) between 1 and 40),
  secondary_metric text not null default '' check (char_length(secondary_metric) <= 64),
  elapsed_seconds integer not null default 0 check (elapsed_seconds between 0 and 1296000),
  player_label text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (game_id, mode, puzzle_date, player_id)
);

create index if not exists game_scores_rank_asc
  on public.game_scores(game_id, mode, puzzle_date, primary_score asc, updated_at asc);

create index if not exists game_scores_rank_desc
  on public.game_scores(game_id, mode, puzzle_date, primary_score desc, updated_at asc);

alter table public.game_scores enable row level security;

revoke all on public.game_scores from public, anon, authenticated;
grant select (
  game_id, mode, puzzle_date, primary_score, sort_dir,
  display_metric, secondary_metric, elapsed_seconds, player_label, created_at, updated_at
) on public.game_scores to anon, authenticated;
grant insert (
  player_id, game_id, mode, puzzle_date, primary_score, sort_dir,
  display_metric, secondary_metric, elapsed_seconds
) on public.game_scores to authenticated;
grant update (
  primary_score, sort_dir, display_metric, secondary_metric, elapsed_seconds
) on public.game_scores to authenticated;

create policy game_scores_public_read on public.game_scores
  for select to anon, authenticated
  using (true);

create policy game_scores_own_insert on public.game_scores
  for insert to authenticated
  with check (
    player_id = (select auth.uid())
    and (
      (mode = 'endless' and puzzle_date = '1970-01-01'::date)
      or
      (mode = 'daily' and puzzle_date between (now() at time zone 'UTC')::date - 13 and (now() at time zone 'UTC')::date)
    )
  );

create policy game_scores_own_update on public.game_scores
  for update to authenticated
  using (player_id = (select auth.uid()))
  with check (
    player_id = (select auth.uid())
    and (
      (mode = 'endless' and puzzle_date = '1970-01-01'::date)
      or
      (mode = 'daily' and puzzle_date between (now() at time zone 'UTC')::date - 13 and (now() at time zone 'UTC')::date)
    )
  );

create or replace function public.game_scores_fill_username()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  select username into strict NEW.player_label
  from public.game_profiles
  where player_id = NEW.player_id;
  return NEW;
end;
$$;

drop trigger if exists require_game_scores_username on public.game_scores;
create trigger require_game_scores_username
  before insert on public.game_scores
  for each row execute function public.game_scores_fill_username();

create or replace function public.keep_best_game_score()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if NEW.sort_dir <> OLD.sort_dir then
    return null;
  end if;
  if NEW.sort_dir = 'desc' and NEW.primary_score <= OLD.primary_score then
    return null;
  end if;
  if NEW.sort_dir = 'asc' and NEW.primary_score >= OLD.primary_score then
    return null;
  end if;
  select username into strict NEW.player_label
  from public.game_profiles
  where player_id = NEW.player_id;
  NEW.created_at = OLD.created_at;
  NEW.updated_at = now();
  return NEW;
end;
$$;

drop trigger if exists keep_best_game_score_trigger on public.game_scores;
create trigger keep_best_game_score_trigger
  before update on public.game_scores
  for each row execute function public.keep_best_game_score();

create or replace view public.game_personal_bests
  with (security_invoker = true) as
  select distinct on (game_id, mode, player_label)
    game_id,
    mode,
    player_label,
    primary_score,
    sort_dir,
    display_metric,
    secondary_metric,
    elapsed_seconds,
    updated_at
  from public.game_scores
  order by
    game_id,
    mode,
    player_label,
    (case when sort_dir = 'desc' then -primary_score::bigint else primary_score::bigint end) asc,
    updated_at asc;

revoke all on public.game_personal_bests from public, anon, authenticated;
grant select on public.game_personal_bests to anon, authenticated;

commit;
