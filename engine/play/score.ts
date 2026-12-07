import type { JudgementResult } from './judgement'

export interface ScoreState {
  score: number
  maxScore: number
}

export const initialScoreState: ScoreState = {
  score: 0,
  maxScore: 0,
}

export const judgementScore: Record<JudgementResult, number> = {
  PERFECT: 1000,
  GOOD: 700,
  BAD: 300,
  MISS: 0,
}

export function calculateScore(
  result: JudgementResult,
): number {
  return judgementScore[result]
}

export function applyScore(
  state: ScoreState,
  result: JudgementResult,
  maxScorePerNote = 1000,
): ScoreState {
  if (
    !Number.isFinite(maxScorePerNote) ||
    maxScorePerNote < 0
  ) {
    throw new Error('Invalid max score per note')
  }

  return {
    score: state.score + calculateScore(result),
    maxScore: state.maxScore + maxScorePerNote,
  }
}

export function resetScore(): ScoreState {
  return { ...initialScoreState }
}
