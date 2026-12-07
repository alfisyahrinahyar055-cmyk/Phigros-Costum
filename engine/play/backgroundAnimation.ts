export interface BackgroundAnimationState {
  opacity: number
  scale: number
  rotation: number
  offsetX: number
  offsetY: number
  elapsed: number
  duration: number
  loop: boolean
}

export function createBackgroundAnimation(
  duration = 10,
  loop = true,
): BackgroundAnimationState {
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error('Invalid background animation duration')
  }

  return {
    opacity: 1,
    scale: 1,
    rotation: 0,
    offsetX: 0,
    offsetY: 0,
    elapsed: 0,
    duration,
    loop,
  }
}

export function updateBackgroundAnimation(
  state: BackgroundAnimationState,
  deltaTime: number,
): BackgroundAnimationState {
  if (!Number.isFinite(deltaTime) || deltaTime < 0) {
    return state
  }

  const elapsed = state.loop
    ? (state.elapsed + deltaTime) % state.duration
    : Math.min(state.duration, state.elapsed + deltaTime)

  return {
    ...state,
    elapsed,
  }
}

export function getBackgroundAnimationProgress(
  state: BackgroundAnimationState,
): number {
  return Math.min(1, state.elapsed / state.duration)
}

export function resetBackgroundAnimation(
  duration = 10,
  loop = true,
): BackgroundAnimationState {
  return createBackgroundAnimation(duration, loop)
}
