# Weekly totals view: design

Approved 2026-12-12.

## Why

Pages load every prediction in one request. Supabase normally returns at most
1,000 rows. There are 900 rows now and about 60 are added each week, so totals
would become silently wrong in game week 17.

## What

A database view, `weekly_scores`: one row per player per round with their points
and number of predictions. It is worked out from `predictions` on each read, so
it cannot fall out of step.

- Leaderboard and Hall of Fame read the view instead of every prediction.
- Predictions page takes standings from the view and loads picks for the current
  round only.
- Weekly Watcher takes the list of submitted rounds from the view and loads picks
  for the selected round only.
- A trigger recalculates stored points when a prediction is edited.
- A failed read of the view shows an error, not zero scores.

## Consequences

- The database's scoring (migration 0003) is now what the app shows. A change to
  the 8 and 5 point values must be made there.
- Nothing should look different. Every player's weekly and season totals are
  compared, old calculation against view, before going live.

## Approaches

1. **View (chosen).** Small result, no copy to keep in step.
2. Stored totals table kept up to date by triggers. Can drift if a trigger misses
   a case.
3. Keep the app as it is and load predictions in batches. No database change, but
   the download grows every week.

## Order

1. The owner runs `supabase/migrations/0005_weekly_scores_view.sql`. This changes
   nothing visible.
2. Totals are compared, then the code is previewed.
3. Live only after the owner approves.
