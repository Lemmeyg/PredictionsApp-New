# Weekly Totals View Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pages stop depending on loading every prediction.

**Architecture:** A `weekly_scores` view sums stored points per player per round. The score functions take those rows instead of predictions.

**Tech Stack:** Next.js 14, Supabase (Postgres view), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-12-weekly-scores-view-design.md`

## Global Constraints

- Nothing on screen changes.
- A failed view read throws; it never shows zeros.
- Do not deploy before the migration has run.

## Review Focus

- A player who missed a round has no view row: shows 0 for that round.
- A round in progress: finished matches count, others do not.
- The viewer has no predictions: Weekly Watcher shows its empty message.
- No open round, or an empty round: no unfiltered prediction query.
- View missing or unreadable: an error, not zero scores.

---

### Task 1: Score functions

**Files:** `src/lib/supabase/database.types.ts`; `src/lib/predictions/{round-scores,standings,weekly-watcher}.ts` and their tests.

**Interfaces — Produces:**
- `interface WeeklyScoreRow { user_id: string; round: number; points: number; predictions: number }`
- `computeRoundScores(profiles, weeklyScores, roundNumbers): RoundScore[]`
- `computeStandings(profiles, weeklyScores, gameweekRound): StandingsEntry[]`
- `getSubmittedRounds(weeklyScores, userId): number[]`

- [ ] Rewrite the tests for the new signatures, including a missed round giving 0; run and see them fail.
- [ ] Implement; run and see them pass.
- [ ] Commit.

### Task 2: Pages

**Files:** `src/lib/supabase/weekly-scores.ts` (create, `fetchWeeklyScores(supabase): Promise<WeeklyScoreRow[]>`, throws on error); `src/app/{leaderboard,hof,predictions,weekly-watcher}/page.tsx`; migration `supabase/migrations/0005_weekly_scores_view.sql`.

- [ ] Point each page at the view; limit prediction queries to one round's fixture ids.
- [ ] `npx vitest run`, `npx tsc --noEmit`, `npm run build` succeed.
- [ ] Commit.

### Task 3: Check against real data (after the owner runs the migration)

- [ ] Every player-round total from the view equals the total calculated from all predictions with `calculatePoints`.
- [ ] Push for a preview; the owner checks it before merge.
