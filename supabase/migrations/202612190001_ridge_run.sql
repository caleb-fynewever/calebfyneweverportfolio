begin;

-- Extend existing game_id (and sort_dir) check constraints on public.game_scores
-- and public.game_progress to allow 'ridge-run' (fastest time wins -> sort_dir = 'asc').
do $$
declare
  rule record;
begin
  for rule in
    select
      conrelid::regclass as tbl,
      conname,
      pg_get_expr(conbin, conrelid) as expr
    from pg_constraint
    where contype = 'c'
      and conrelid in ('public.game_scores'::regclass, 'public.game_progress'::regclass)
      and pg_get_expr(conbin, conrelid) like '%game_id%'
  loop
    if rule.expr like '%ridge-run%' then
      continue;
    end if;
    execute format('alter table %s drop constraint %I', rule.tbl, rule.conname);
    execute format(
      'alter table %s add constraint %I check ((%s) or (game_id = ''ridge-run'' %s))',
      rule.tbl,
      rule.conname,
      rule.expr,
      case when rule.expr like '%sort_dir%' then 'and sort_dir = ''asc''' else '' end
    );
  end loop;
end $$;

notify pgrst, 'reload schema';

commit;
