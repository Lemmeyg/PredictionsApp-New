import type { createClient } from './server'
import type { WeeklyScoreRow } from './database.types'

/**
 * Every player's points per round. Throws rather than returning nothing, so a
 * failed read can't show up as everyone scoring zero.
 */
export async function fetchWeeklyScores(
  supabase: ReturnType<typeof createClient>
): Promise<WeeklyScoreRow[]> {
  const { data, error } = await supabase.from('weekly_scores').select('*')

  if (error) {
    throw new Error(`Could not read weekly scores: ${error.message}`)
  }

  return (data ?? []) as WeeklyScoreRow[]
}
