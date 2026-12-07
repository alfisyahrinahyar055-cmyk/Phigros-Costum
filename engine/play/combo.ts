import type { JudgementResult } from './judgement'

export interface ComboState {
  combo: number
  maxCombo: number
  totalNotes: number
  judgements: Record<JudgementResult, number>
}

export const initialComboState: ComboState = {
  combo: 0,
  maxCombo: 0,
  totalNotes: 0,
  judgements: {
    PERFECT: 0,
    GOOD: 0,
    BAD: 0,
    MISS: 0,
  },
}

export function applyJudgement(
  state: ComboState,
  result: JudgementResult,
): ComboState {
  const judgements = {
    ...state.judgements,
    [result]: state.judgements[result] + 1,
  }

  const combo =
    result === 'PERFECT' || result === 'GOOD'
      ? state.combo + 1
      : 0

  return {
    combo,
    maxCombo: Math.max(state.maxCombo, combo),
    totalNotes: state.totalNotes + 1,
    judgements,
  }
}

export function resetCombo(): ComboState {
  return { ...initialComboState, judgements: {
    PERFECT: 0,
    GOOD: 0,
    BAD: 0,
    MISS: 0,
  } }
}
