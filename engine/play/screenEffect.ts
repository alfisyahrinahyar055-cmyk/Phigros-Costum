export type ScreenEffectType =
  | 'NONE'
  | 'FLASH'
  | 'SHAKE'
  | 'FADE'
  | 'PULSE'

export interface ScreenEffectState {
  type: ScreenEffectType
  intensity: number
  duration: number
  elapsed: number
  active: boolean
}

export function createScreenEffect(
  type: ScreenEffectType,
  intensity = 1,
  duration = 0.25,
): ScreenEffectState {
  if (
    !Number.isFinite(intensity) ||
    intensity < 0 ||
    intensity > 1 ||
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    throw new Error('Invalid screen effect settings')
  }

  return {
    type,
    intensity,
    duration,
    elapsed: 0,
    active: type !== 'NONE',
  }
}

export function updateScreenEffect(
  state: ScreenEffectState,
  deltaTime: number,
): ScreenEffectState {
  if (!Number.isFinite(deltaTime) || deltaTime < 0) {
    return state
  }

  const elapsed = Math.min(
    state.duration,
    state.elapsed + deltaTime,
  )

  return {
    ...state,
    elapsed,
    active: elapsed < state.duration && state.type !== 'NONE',
  }
}

export function getScreenEffectProgress(
  state: ScreenEffectState,
): number {
  return Math.min(1, state.elapsed / state.duration)
}

export function clearScreenEffect(): ScreenEffectState {
  return {
    type: 'NONE',
    intensity: 0,
    duration: 0.25,
    elapsed: 0,
    active: false,
  }
}
