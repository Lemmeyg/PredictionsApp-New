import { describe, expect, it } from 'vitest'
import { getSubmittedRounds } from './weekly-watcher'

const row = (user_id: string, round: number) => ({ user_id, round, points: 0, predictions: 10 })

describe('getSubmittedRounds', () => {
  it("returns only the user's rounds, latest first", () => {
    const rows = [row('p1', 1), row('p1', 3), row('p2', 4), row('p1', 2)]

    expect(getSubmittedRounds(rows, 'p1')).toEqual([3, 2, 1])
  })

  it('returns nothing when the user has no predictions', () => {
    expect(getSubmittedRounds([row('p2', 1)], 'p1')).toEqual([])
  })
})
