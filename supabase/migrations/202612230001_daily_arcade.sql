begin;

-- Retain historical games, scores and sort directions. Extend only the ID
-- and score direction checks from the games migrations.
do $$
declare
  rule record;
begin
  for rule in
    select conrelid::regclass as tbl, conname, pg_get_expr(conbin, conrelid) as expr
    from pg_constraint
    where contype = 'c'
      and conrelid in ('public.game_scores'::regclass, 'public.game_progress'::regclass)
      and pg_get_expr(conbin, conrelid) like '%game_id%'
      and pg_get_expr(conbin, conrelid) like '%ridge-run%'
  loop
    if rule.expr like '%comet-drop%' and rule.expr like '%rare-bird%' and rule.expr like '%bloom-box%' then
      continue;
    end if;
    execute format('alter table %s drop constraint %I', rule.tbl, rule.conname);
    execute format(
      'alter table %s add constraint %I check ((%s) or (game_id in (''comet-drop'', ''rare-bird'', ''bloom-box'') %s))',
      rule.tbl, rule.conname, rule.expr,
      case when rule.expr like '%sort_dir%' then 'and sort_dir = ''desc''' else '' end
    );
  end loop;
end $$;

notify pgrst, 'reload schema';
commit;
