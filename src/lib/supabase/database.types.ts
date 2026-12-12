export interface Profile {
  id: string
  display_name: string
  initials: string | null
  is_admin: boolean
  created_at: string
}

export interface FixtureRow {
  id: number
  round: number
  home_team: string
  away_team: string
  kickoff_time: string
  status: string
  home_score: number | null
  away_score: number | null
  result_source: 'api' | 'admin' | null
  updated_at: string
}

export interface PredictionRow {
  id: string
  user_id: string
  fixture_id: number
  predicted_home_score: number
  predicted_away_score: number
  submitted_at: string
  // Kept in sync by a database trigger (see supabase/migrations/0003_predictions_score_points.sql)
  // for cross-checking against the app's live TypeScript scoring calculation.
  actual_score: string | null
  points_awarded: number | null
}

// One row of the weekly_scores view (supabase/migrations/0005_weekly_scores_view.sql).
export interface WeeklyScoreRow {
  user_id: string
  round: number
  points: number
  predictions: number
}

export interface HofSeasonWinner {
  id: string
  competition_name: string
  season: string
  winner_name: string
  final_points: number
  created_at: string
}

export interface HofWeeklyHighScore {
  id: string
  season: string
  week_number: number
  player_name: string
  score: number
  created_at: string
}
