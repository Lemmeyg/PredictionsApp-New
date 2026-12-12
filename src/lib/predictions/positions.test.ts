import { describe, expect, it } from 'vitest'
import { computeRoundPositions, tieOffset } from './positions'
import type { RoundScore } from './round-scores'

const score = (profileId: string, round: number, points: number): RoundScore => ({
  round,
  profileId,
  displayName: profileId,
  initials: null,
  points,
})

const positionsIn = (scores: RoundScore[], profileId: string) =>
  computeRoundPositions(scores)
    .get(profileId)!
    .map((p) => p.position)

describe('computeRoundPositions', () => {
  it('ranks on the running season total, not the week score', () => {
    const scores = [score('a', 1, 30), score('b', 1, 10), score('a', 2, 5), score('b', 2, 20)]

    // b wins week 2 but is still behind on 30 v 35.
    expect(positionsIn(scores, 'a')).toEqual([1, 1])
    expect(positionsIn(scores, 'b')).toEqual([2, 2])
    expect(computeRoundPositions(scores).get('a')!.map((p) => p.total)).toEqual([30, 35])
  })

  it('gives level players a shared position and skips the next one', () => {
    const scores = [score('a', 1, 20), score('b', 1, 15), score('c', 1, 15), score('d', 1, 5)]
    const result = computeRoundPositions(scores)

    expect(['a', 'b', 'c', 'd'].map((id) => result.get(id)![0].position)).toEqual([1, 2, 2, 4])
    expect(result.get('b')![0]).toMatchObject({ tieIndex: 0, tieCount: 2 })
    expect(result.get('c')![0]).toMatchObject({ tieIndex: 1, tieCount: 2 })
    expect(result.get('a')![0]).toMatchObject({ tieIndex: 0, tieCount: 1 })
  })

  it('puts everyone first when all are level', () => {
    const result = computeRoundPositions([score('a', 1, 0), score('b', 1, 0), score('c', 1, 0)])

    expect(['a', 'b', 'c'].map((id) => result.get(id)![0].position)).toEqual([1, 1, 1])
    expect(result.get('c')![0]).toMatchObject({ tieIndex: 2, tieCount: 3 })
  })

  it('places a player with no points last', () => {
    const scores = [score('new', 1, 0), score('a', 1, 10), score('b', 1, 8)]

    expect(positionsIn(scores, 'new')).toEqual([3])
  })

  it('returns points in round order however the input is ordered', () => {
    const scores = [score('a', 2, 5), score('b', 2, 40), score('a', 1, 30), score('b', 1, 0)]

    expect(computeRoundPositions(scores).get('a')!.map((p) => p.round)).toEqual([1, 2])
    expect(positionsIn(scores, 'a')).toEqual([1, 2])
  })

  it('returns nothing when there are no finished rounds', () => {
    expect(computeRoundPositions([]).size).toBe(0)
  })
})

describe('tieOffset', () => {
  it('does not move a player who is level with nobody', () => {
    expect(tieOffset(0, 1, 6)).toBe(0)
  })

  it('spreads level players evenly around their position', () => {
    expect([0, 1, 2].map((i) => tieOffset(i, 3, 6))).toEqual([-6, 0, 6])
    expect([0, 1].map((i) => tieOffset(i, 2, 6))).toEqual([-3, 3])
  })
})
