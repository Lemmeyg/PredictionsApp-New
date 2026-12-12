# League Position by Week Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show each player's season table position after every finished week.

**Architecture:** A pure function turns the existing per-round scores into positions. A new client component draws them as SVG, under Season Progress.

**Tech Stack:** Next.js 14, React 18, Tailwind, Vitest (node environment).

**Spec:** `docs/superpowers/specs/2026-12-12-league-position-chart-design.md`

## Global Constraints

- Heading is exactly "League Position by Week".
- Level players share a position (1, 2, 2, 4) and are nudged apart vertically.
- Same player colours, initials and names as Season Progress.
- No new dependencies. No change to Season Progress, the table, scoring or the database.
- Nothing is pushed or deployed.

## Review Focus

- Every player level: all show 1st, and the nudged markers stay inside one row.
- A player with no predictions yet: listed with 0 points, placed last.
- Only one finished week: markers draw, with no division by zero.
- Only one player: no division by zero on the position axis.
- Rounds supplied out of order: output is in round order.

---

### Task 1: Position calculation

**Files:**
- Create: `src/lib/predictions/positions.ts`
- Test: `src/lib/predictions/positions.test.ts`

**Interfaces:**
- Consumes: `RoundScore` from `./round-scores`.
- Produces:
  - `interface PositionPoint { round: number; position: number; total: number; tieIndex: number; tieCount: number }`
  - `computeRoundPositions(roundScores: RoundScore[]): Map<string, PositionPoint[]>` keyed by profileId. `tieIndex` follows the order players first appear in the input.
  - `tieOffset(tieIndex: number, tieCount: number, spacing: number): number`, centred on 0.

- [ ] **Step 1: Write failing tests** for: running totals decide position, not the week's score; level players give 1, 2, 2, 4; all level gives 1 for all; a zero-score player is last; shuffled round order; `tieOffset(0,1,6) === 0`, `tieOffset(0,3,6) === -6`, `tieOffset(2,3,6) === 6`; empty input gives an empty map.
- [ ] **Step 2:** `npx vitest run src/lib/predictions/positions.test.ts`, expect FAIL (module missing).
- [ ] **Step 3:** Implement the two functions.
- [ ] **Step 4:** Run again, expect PASS.
- [ ] **Step 5:** Commit.

### Task 2: Chart and page

**Files:**
- Create: `src/components/leaderboard/chart-palette.ts` (`PLAYER_PALETTE`, moved from the Season Progress chart)
- Create: `src/components/leaderboard/league-position-chart.tsx`
- Modify: `src/components/leaderboard/cumulative-score-chart.tsx` (import the palette)
- Modify: `src/app/leaderboard/page.tsx` (build series, render under Season Progress)

**Interfaces:**
- Consumes: `computeRoundPositions`, `tieOffset`, `PositionPoint`.
- Produces: `LeaguePositionChart({ series: PositionSeries[]; roundNumbers: number[] })`, where `PositionSeries = { playerId: string; displayName: string; initials: string | null; points: PositionPoint[] }`. Series are in the same alphabetical order as Season Progress, so colours match.

- [ ] **Step 1:** Move the palette; add the component with hover, tap and arrow-key tooltip, and legend buttons that toggle a highlight.
- [ ] **Step 2:** Add it to the page.
- [ ] **Step 3:** `npx vitest run`, `npx tsc --noEmit`, `npm run build`, all expected to succeed.
- [ ] **Step 4:** Render the component with the real season data and look at it.
- [ ] **Step 5:** Commit.
