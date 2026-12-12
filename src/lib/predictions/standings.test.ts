import { describe, expect, it } from 'vitest'
import { computeStandings } from './standings'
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

describe('computeStandings', () => {
  it('sorts players by total points descending', () => {
    const profiles = [profile({ id: 'p1' }), profile({ id: 'p2' })]
    const standings = computeStandings(profiles, [row('p1', 1, 5), row('p2', 1, 8)], 1)

    expect(standings.map((s) => s.profileId)).toEqual(['p2', 'p1'])
    expect(standings.map((s) => s.total)).toEqual([8, 5])
  })

  it('adds every round into the total but only one into gameweekTotal', () => {
    const standings = computeStandings([profile({ id: 'p1' })], [row('p1', 1, 8), row('p1', 2, 13)], 2)

    expect(standings[0]).toMatchObject({ total: 21, gameweekTotal: 13 })
  })

  it('gives a gameweekTotal of 0 with no round on show or none entered', () => {
    const profiles = [profile({ id: 'p1' })]

    expect(computeStandings(profiles, [row('p1', 1, 8)], null)[0].gameweekTotal).toBe(0)
    expect(computeStandings(profiles, [row('p1', 1, 8)], 2)[0].gameweekTotal).toBe(0)
  })

  it('handles a player with no predictions', () => {
    expect(computeStandings([profile({ id: 'p1' })], [], null)).toEqual([
      { profileId: 'p1', displayName: 'Player', initials: 'PL', total: 0, gameweekTotal: 0 },
    ])
  })
})
