import type { WeeklyScoreRow } from '@/lib/supabase/database.types'

/** The rounds a user has entered predictions for, latest first. */
export function getSubmittedRounds(weeklyScores: WeeklyScoreRow[], userId: string): number[] {
  return weeklyScores
    .filter((w) => w.user_id === userId)
    .map((w) => w.round)
    .sort((a, b) => b - a)
}
