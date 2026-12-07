import type { JudgementResult } from './judgement'

export interface AccuracyState {
  totalNotes: number
  earnedPoints: number
  possiblePoints: number
}

const accuracyPoints: Record<JudgementResult, number> = {
  PERFECT: 1000,
  GOOD: 700,
  BAD: 300,
  MISS: 0,
}

export const initialAccuracyState: AccuracyState = {
  totalNotes: 0,
  earnedPoints: 0,
  possiblePoints: 0,
}

export function applyAccuracy(
  state: AccuracyState,
  result: JudgementResult,
): AccuracyState {
  return {
    totalNotes: state.totalNotes + 1,
    earnedPoints: state.earnedPoints + accuracyPoints[result],
    possiblePoints: state.possiblePoints + 1000,
  }
}

export function calculateAccuracy(
  state: AccuracyState,
): number {
  if (state.possiblePoints === 0) {
    return 100
  }

  return (
    (state.earnedPoints / state.possiblePoints) * 100
  )
}

export function resetAccuracy(): AccuracyState {
  return { ...initialAccuracyState }
}
