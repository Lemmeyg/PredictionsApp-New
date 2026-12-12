import { describe, expect, it } from 'vitest'
import { computeRoundScores, getTopGameweekScores, getWeeksWon } from './round-scores'
import type { Profile } from '@/lib/supabase/database.types'

function profile(overrides: Partial<Profile>): Profile {
  return {
    id: 'p1',
    display_name: 'Player',
    initials: 'PL',
    is_admin: false,
    created_at: '2026-08-01T00:00:00Z',
    ...overrides,
  }
}

const row = (user_id: string, round: number, points: number) => ({
  user_id,
  round,
  points,
  predictions: 10,
})

describe('computeRoundScores', () => {
  it("gives each player's total for each requested round", () => {
    const scores = computeRoundScores([profile({ id: 'p1' })], [row('p1', 1, 16), row('p1', 2, 5)], [1, 2])
    expect(scores).toEqual([
      { round: 1, profileId: 'p1', displayName: 'Player', initials: 'PL', points: 16 },
      { round: 2, profileId: 'p1', displayName: 'Player', initials: 'PL', points: 5 },
    ])
  })

  it('gives 0 for a round the player missed', () => {
    const scores = computeRoundScores([profile({ id: 'p1' })], [row('p1', 2, 5)], [1, 2])
    expect(scores.map((s) => s.points)).toEqual([0, 5])
  })

  it("ignores rounds not asked for and other players' rows", () => {
    const scores = computeRoundScores([profile({ id: 'p1' })], [row('p1', 5, 8), row('p2', 1, 8)], [1])
    expect(scores.map((s) => s.points)).toEqual([0])
  })
})

describe('getTopGameweekScores', () => {
  it('returns the highest-scoring rows first, capped at the limit', () => {
    const scores = [
      { round: 1, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 10 },
      { round: 2, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 25 },
      { round: 1, profileId: 'p2', displayName: 'Bob', initials: 'BO', points: 5 },
    ]
    expect(getTopGameweekScores(scores, 2)).toEqual([
      { round: 2, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 25 },
      { round: 1, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 10 },
    ])
  })
})

describe('getWeeksWon', () => {
  it('credits the single highest scorer in a round', () => {
    const scores = [
      { round: 1, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 13 },
      { round: 1, profileId: 'p2', displayName: 'Bob', initials: 'BO', points: 8 },
    ]
    expect(getWeeksWon(scores)).toEqual([
      { profileId: 'p1', displayName: 'Alice', initials: 'AL', weeksWon: 1 },
    ])
  })

  it('credits every player tied for the highest score in a round', () => {
    const scores = [
      { round: 1, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 8 },
      { round: 1, profileId: 'p2', displayName: 'Bob', initials: 'BO', points: 8 },
      { round: 1, profileId: 'p3', displayName: 'Cara', initials: 'CA', points: 3 },
    ]
    const result = getWeeksWon(scores)
    expect(result).toHaveLength(2)
    expect(result.map((r) => r.profileId).sort()).toEqual(['p1', 'p2'])
  })

  it('does not credit anyone for a round where the max score is zero', () => {
    const scores = [
      { round: 1, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 0 },
      { round: 1, profileId: 'p2', displayName: 'Bob', initials: 'BO', points: 0 },
    ]
    expect(getWeeksWon(scores)).toEqual([])
  })

  it('sums wins across multiple rounds and sorts by most weeks won', () => {
    const scores = [
      { round: 1, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 8 },
      { round: 1, profileId: 'p2', displayName: 'Bob', initials: 'BO', points: 3 },
      { round: 2, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 5 },
      { round: 2, profileId: 'p2', displayName: 'Bob', initials: 'BO', points: 10 },
      { round: 3, profileId: 'p1', displayName: 'Alice', initials: 'AL', points: 8 },
      { round: 3, profileId: 'p2', displayName: 'Bob', initials: 'BO', points: 2 },
    ]
    expect(getWeeksWon(scores)).toEqual([
      { profileId: 'p1', displayName: 'Alice', initials: 'AL', weeksWon: 2 },
      { profileId: 'p2', displayName: 'Bob', initials: 'BO', weeksWon: 1 },
    ])
  })
})
