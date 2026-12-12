import type { Profile, WeeklyScoreRow } from '@/lib/supabase/database.types'

export interface StandingsEntry {
  profileId: string
  displayName: string
  initials: string | null
  total: number
  gameweekTotal: number
}

/**
 * Season standings for every player, sorted by total points descending.
 * Shared by the leaderboard page (display) and the predictions page
 * (rank-relative highlighting), so both stay in agreement. Only finished
 * matches carry points, so a round in progress shows a running total.
 */
export function computeStandings(
  profiles: Profile[],
  weeklyScores: WeeklyScoreRow[],
  gameweekRound: number | null
): StandingsEntry[] {
  return profiles
    .map((profile) => {
      const rows = weeklyScores.filter((w) => w.user_id === profile.id)

      return {
        profileId: profile.id,
        displayName: profile.display_name,
        initials: profile.initials,
        total: rows.reduce((sum, w) => sum + w.points, 0),
        gameweekTotal: rows.find((w) => w.round === gameweekRound)?.points ?? 0,
      }
    })
    .sort((a, b) => b.total - a.total)
}
