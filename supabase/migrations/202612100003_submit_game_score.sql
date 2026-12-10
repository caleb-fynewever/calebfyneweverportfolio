begin;

-- Keep player IDs private while allowing an atomic personal-best update.
create or replace function public.submit_game_score(
  p_game_id text, p_mode text, p_puzzle_date date, p_primary_score integer,
  p_sort_dir text, p_display_metric text, p_secondary_metric text, p_elapsed_seconds integer
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  player uuid := auth.uid();
  today date := (now() at time zone 'UTC')::date;
begin
  if player is null then
    raise exception 'Sign in to submit a time' using errcode = '42501';
  end if;
  if not ((p_mode = 'daily' and p_puzzle_date between today - 13 and today)
       or (p_mode = 'endless' and p_puzzle_date = date '1970-01-01')) then
    raise exception 'Puzzle date outside scoring window' using errcode = '22023';
  end if;
  insert into public.game_scores
    (player_id, game_id, mode, puzzle_date, primary_score, sort_dir, display_metric, secondary_metric, elapsed_seconds)
  values (player, p_game_id, p_mode, p_puzzle_date, p_primary_score, p_sort_dir,
          p_display_metric, p_secondary_metric, p_elapsed_seconds)
  on conflict (game_id, mode, puzzle_date, player_id) do update
    set primary_score = excluded.primary_score, sort_dir = excluded.sort_dir,
        display_metric = excluded.display_metric, secondary_metric = excluded.secondary_metric,
        elapsed_seconds = excluded.elapsed_seconds;
end;
$$;

revoke all on function public.submit_game_score(text,text,date,integer,text,text,text,integer) from public, anon;
grant execute on function public.submit_game_score(text,text,date,integer,text,text,text,integer) to authenticated;
notify pgrst, 'reload schema';
commit;
