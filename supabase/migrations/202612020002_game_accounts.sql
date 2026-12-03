begin;
create table public.game_profiles (
  player_id uuid primary key references auth.users on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,20}$')
);
create unique index game_profiles_name on public.game_profiles(lower(username));
create table public.game_progress (
  player_id uuid not null references auth.users on delete cascade,
  game_id text not null check (game_id in ('trailhead','beacon-field','letterlift','odd-market')),
  day integer not null,
  run jsonb not null check (jsonb_typeof(run)='object' and octet_length(run::text)<65536),
  primary key(player_id,game_id,day)
);
alter table public.game_profiles enable row level security;
alter table public.game_progress enable row level security;
revoke all on public.game_profiles, public.game_progress from public,anon,authenticated;
grant select,insert on public.game_profiles to authenticated;
grant select,insert,update on public.game_progress to authenticated;
create policy own_profile on public.game_profiles for all to authenticated using(player_id=auth.uid()) with check(player_id=auth.uid());
create policy own_progress on public.game_progress for all to authenticated using(player_id=auth.uid()) with check(player_id=auth.uid());
create function public.keep_latest_game_progress() returns trigger language plpgsql set search_path='' as $$
begin
 if (OLD.run->>'result' is not null and NEW.run->>'result' is null)
 or coalesce((OLD.run->>'savedAt')::bigint,0)>coalesce((NEW.run->>'savedAt')::bigint,0) then return null; end if;
 return new;
end $$;
create trigger latest_progress before update on public.game_progress for each row execute function public.keep_latest_game_progress();
alter table public.puzzle_scores alter column player_label drop expression;
create function public.game_score_username() returns trigger language plpgsql set search_path='' as $$
begin
 select username into strict NEW.player_label from public.game_profiles where player_id=NEW.player_id;
 return NEW;
end $$;
create trigger require_score_username before insert on public.puzzle_scores for each row execute function public.game_score_username();
create function public.name_previous_scores() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update public.puzzle_scores set player_label=NEW.username where player_id=NEW.player_id;
 return NEW;
end $$;
create trigger name_previous_scores after insert on public.game_profiles for each row execute function public.name_previous_scores();
commit;
