import type { RoundScore } from './round-scores'

export interface PositionPoint {
  round: number
  /** Season table position after this round; level players share one. */
  position: number
  /** Season points after this round. */
  total: number
  /** Which of the players sharing this position this is, from 0. */
  tieIndex: number
  /** How many players share this position, including this one. */
  tieCount: number
}

/** Every player's season position after each round, keyed by profile id. */
export function computeRoundPositions(roundScores: RoundScore[]): Map<string, PositionPoint[]> {
  const rounds = Array.from(new Set(roundScores.map((s) => s.round))).sort((a, b) => a - b)
  // Players keep the order they first appear in, which fixes the order level
  // players are drawn in from one week to the next.
  const playerIds = Array.from(new Set(roundScores.map((s) => s.profileId)))

  const totals = new Map(playerIds.map((id) => [id, 0]))
  const positions = new Map<string, PositionPoint[]>(playerIds.map((id) => [id, []]))

  for (const round of rounds) {
    for (const score of roundScores) {
      if (score.round === round) {
        totals.set(score.profileId, totals.get(score.profileId)! + score.points)
      }
    }

    for (const id of playerIds) {
      const total = totals.get(id)!
      const level = playerIds.filter((other) => totals.get(other) === total)

      positions.get(id)!.push({
        round,
        position: playerIds.filter((other) => totals.get(other)! > total).length + 1,
        total,
        tieIndex: level.indexOf(id),
        tieCount: level.length,
      })
    }
  }

  return positions
}

/** Vertical nudge that keeps level players' lines apart, centred on 0. */
export function tieOffset(tieIndex: number, tieCount: number, spacing: number): number {
  return (tieIndex - (tieCount - 1) / 2) * spacing
}
