import { createClient } from '@/lib/supabase/server'
import { getActiveRound, getLatestCompletedRound } from '@/lib/predictions/gameweek'
import { computeStandings } from '@/lib/predictions/standings'
import {
  computeRoundScores,
  getTopGameweekScores,
  getWeeksWon,
} from '@/lib/predictions/round-scores'
import { computeRoundPositions } from '@/lib/predictions/positions'
import type { FixtureRow, PredictionRow, Profile } from '@/lib/supabase/database.types'
import { LeaderboardTable, type LeaderboardEntry } from '@/components/leaderboard/leaderboard-table'
import {
  CumulativeScoreChart,
  type PlayerSeries,
} from '@/components/leaderboard/cumulative-score-chart'
import { LeaguePositionChart } from '@/components/leaderboard/league-position-chart'
import { TopGameweekScoresTable, WeeksWonTable } from '@/components/leaderboard/stats-tables'
import { BackToHomeButton } from '@/components/back-to-home-button'

const TOP_SCORES_LIMIT = 5

export default async function LeaderboardPage() {
  const supabase = createClient()

  const [{ data: profilesData }, { data: fixturesData }, { data: predictionsData }] =
    await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('fixtures').select('*'),
      supabase.from('predictions').select('*'),
    ])

  const profiles = (profilesData ?? []) as Profile[]
  const fixtures = (fixturesData ?? []) as FixtureRow[]
  const predictions = (predictionsData ?? []) as PredictionRow[]

  const latestRound = getLatestCompletedRound(fixtures)
  const roundNumbers = latestRound === null ? [] : Array.from({ length: latestRound }, (_, i) => i + 1)
  const roundScores = computeRoundScores(profiles, fixtures, predictions, roundNumbers)

  // The gameweek on show: the round in progress, or the last one played
  // during the gap before the next kicks off.
  const activeRound = getActiveRound(fixtures)

  // The weekly-scores dropdown also shows the active round while it is
  // still in progress (a partial running total). The season chart, top
  // scores, and weeks-won stats stay on completed rounds only, so an
  // unfinished week can't top them.
  const dropdownRoundScores =
    activeRound !== null && (latestRound === null || activeRound > latestRound)
      ? [
          ...roundScores,
          ...computeRoundScores(profiles, fixtures, predictions, [activeRound]),
        ]
      : roundScores

  const entries: LeaderboardEntry[] = computeStandings(
    profiles,
    fixtures,
    predictions,
    activeRound
  ).map((entry, index) => ({
    rank: String(index + 1),
    profileId: entry.profileId,
    player: entry.displayName,
    total: entry.total,
    gameweekTotal: entry.gameweekTotal,
    // Most recent round first, for the leaderboard's weekly-scores dropdown.
    weeklyScores: dropdownRoundScores
      .filter((s) => s.profileId === entry.profileId)
      .map((s) => ({ round: s.round, points: s.points }))
      .reverse(),
  }))

  // Players get a fixed color assignment (alphabetical by name) so a given
  // player's line color never changes as their rank moves week to week --
  // color follows the entity, never its rank.

  const playerSeries: PlayerSeries[] = [...profiles]
    .sort((a, b) => a.display_name.localeCompare(b.display_name))
    .map((profile) => {
      let running = 0
      const points = roundScores
        .filter((s) => s.profileId === profile.id)
        .map((s) => {
          running += s.points
          return { round: s.round, cumulativeTotal: running }
        })

      return {
        playerId: profile.id,
        displayName: profile.display_name,
        initials: profile.initials,
        points,
      }
    })

  // Sorted by name so level players are always nudged in the same order.
  const positions = computeRoundPositions(
    [...roundScores].sort((a, b) => a.displayName.localeCompare(b.displayName))
  )
  // Same player order as Season Progress, so each keeps their colour.
  const positionSeries = playerSeries.map(({ playerId, displayName, initials }) => ({
    playerId,
    displayName,
    initials,
    points: positions.get(playerId) ?? [],
  }))

  const topScores = getTopGameweekScores(roundScores, TOP_SCORES_LIMIT)
  const weeksWon = getWeeksWon(roundScores)

  return (
    <div className="container mx-auto p-4">
      <BackToHomeButton />
      <h1 className="text-2xl font-semibold text-foreground mb-4">Leaderboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-8 items-start">
        <LeaderboardTable data={entries} gameweekRound={activeRound} />
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Season Progress</h2>
          <CumulativeScoreChart series={playerSeries} roundNumbers={roundNumbers} />
          <h2 className="text-lg font-semibold text-foreground mt-8 mb-4">
            League Position by Week
          </h2>
          <LeaguePositionChart series={positionSeries} roundNumbers={roundNumbers} />
        </div>
      </div>
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Top Gameweek Scores</h2>
        <TopGameweekScoresTable scores={topScores} />
      </div>
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Weeks Won</h2>
        <WeeksWonTable entries={weeksWon} />
      </div>
    </div>
  )
}
