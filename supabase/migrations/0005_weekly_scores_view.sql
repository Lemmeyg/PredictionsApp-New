-- supabase/migrations/0005_weekly_scores_view.sql
-- One row per player per round, so pages no longer need to load every
-- prediction (Supabase returns at most 1,000 rows per request by default).
--
-- Safe to re-run.

-- security_invoker makes the view obey the same row level security as the
-- tables behind it.
create or replace view public.weekly_scores
with (security_invoker = true) as
select
  p.user_id,
  f.round,
  coalesce(sum(p.points_awarded), 0)::integer as points,
  count(*)::integer as predictions
from public.predictions p
join public.fixtures f on f.id = p.fixture_id
group by p.user_id, f.round;

revoke all on public.weekly_scores from anon;
grant select on public.weekly_scores to authenticated, service_role;

-- Migration 0003 recalculates points when a prediction is added or a result
-- changes. The view depends on those points, so recalculate on edits too.
-- The column list stops the recalculation from re-firing this trigger.
drop trigger if exists on_prediction_updated on public.predictions;
create trigger on_prediction_updated
  after update of fixture_id, predicted_home_score, predicted_away_score on public.predictions
  for each row execute procedure public.handle_prediction_inserted();
