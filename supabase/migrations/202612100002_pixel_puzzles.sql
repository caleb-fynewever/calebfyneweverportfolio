begin;
-- Extend the existing checks, preserving all historical rows and their score directions.
do $$
declare rule record;
begin
 for rule in select conrelid::regclass as tbl, conname, pg_get_expr(conbin,conrelid) as expr
   from pg_constraint where contype='c'
   and conrelid in ('public.game_scores'::regclass,'public.game_progress'::regclass)
   and pg_get_expr(conbin,conrelid) like '%game_id%'
 loop
   execute format('alter table %s drop constraint %I', rule.tbl, rule.conname);
   execute format('alter table %s add constraint %I check ((%s) or (game_id in (''stamp-works'',''word-spool'',''lantern-call'',''parcel-scale'') %s))',
      rule.tbl, rule.conname, rule.expr, case when rule.expr like '%sort_dir%' then 'and sort_dir = ''asc''' else '' end);
 end loop;
end $$;
commit;
