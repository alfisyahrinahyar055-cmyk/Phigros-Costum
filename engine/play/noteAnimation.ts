export type NoteAnimationType =
  | 'IDLE'
  | 'APPROACH'
  | 'HIT'
  | 'MISS'
  | 'FADE_OUT'

export interface NoteAnimationState {
  type: NoteAnimationType
  progress: number
  duration: number
}

export function createNoteAnimation(
  type: NoteAnimationType = 'IDLE',
  duration = 0.2,
): NoteAnimationState {
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error('Invalid animation duration')
  }

  return {
    type,
    progress: 0,
    duration,
  }
}

export function updateNoteAnimation(
  state: NoteAnimationState,
  deltaTime: number,
): NoteAnimationState {
  if (!Number.isFinite(deltaTime) || deltaTime < 0) {
    return state
  }

  return {
    ...state,
    progress: Math.min(
      1,
      state.progress + deltaTime / state.duration,
    ),
  }
}

export function isNoteAnimationFinished(
  state: NoteAnimationState,
): boolean {
  return state.progress >= 1
}

export function resetNoteAnimation(
  state: NoteAnimationState,
): NoteAnimationState {
  return {
    ...state,
    progress: 0,
    type: 'IDLE',
  }
}
