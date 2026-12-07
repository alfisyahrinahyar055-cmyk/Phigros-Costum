import type { ComboState } from './combo'
import type { ScoreState } from './score'
import type { AccuracyState } from './accuracy'

export type ClearStatus =
  | 'FAILED'
  | 'CLEAR'
  | 'FULL_COMBO'
  | 'ALL_PERFECT'

export interface PlayResult {
  score: number
  maxScore: number
  accuracy: number
  combo: number
  maxCombo: number
  totalNotes: number
  clearStatus: ClearStatus
}

export function createPlayResult(
  combo: ComboState,
  score: ScoreState,
  accuracy: AccuracyState,
): PlayResult {
  const totalNotes = combo.totalNotes
  const misses = combo.judgements.MISS
  const bads = combo.judgements.BAD
  const goods = combo.judgements.GOOD

  let clearStatus: ClearStatus = 'CLEAR'

  if (totalNotes === 0 || misses > 0) {
    clearStatus = 'FAILED'
  } else if (bads === 0 && goods === 0) {
    clearStatus = 'ALL_PERFECT'
  } else if (bads === 0 && goods >= 0) {
    clearStatus = 'FULL_COMBO'
  }

  const accuracyValue =
    accuracy.possiblePoints === 0
      ? 100
      : (accuracy.earnedPoints / accuracy.possiblePoints) * 100

  return {
    score: score.score,
    maxScore: score.maxScore,
    accuracy: accuracyValue,
    combo: combo.combo,
    maxCombo: combo.maxCombo,
    totalNotes,
    clearStatus,
  }
}
