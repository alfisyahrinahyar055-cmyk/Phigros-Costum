import type { JudgementResult } from './judgement'

export interface NoteCounterState {
  total: number
  remaining: number
  judged: number
  perfect: number
  good: number
  bad: number
  miss: number
}

export function createNoteCounter(
  totalNotes: number,
): NoteCounterState {
  if (!Number.isInteger(totalNotes) || totalNotes < 0) {
    throw new Error('Invalid total note count')
  }

  return {
    total: totalNotes,
    remaining: totalNotes,
    judged: 0,
    perfect: 0,
    good: 0,
    bad: 0,
    miss: 0,
  }
}

export function countNote(
  state: NoteCounterState,
  result: JudgementResult,
): NoteCounterState {
  if (state.remaining <= 0) {
    return state
  }

  return {
    ...state,
    remaining: state.remaining - 1,
    judged: state.judged + 1,
    perfect: state.perfect + (result === 'PERFECT' ? 1 : 0),
    good: state.good + (result === 'GOOD' ? 1 : 0),
    bad: state.bad + (result === 'BAD' ? 1 : 0),
    miss: state.miss + (result === 'MISS' ? 1 : 0),
  }
}
