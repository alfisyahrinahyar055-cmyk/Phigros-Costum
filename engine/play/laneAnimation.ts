export interface LaneAnimationState {
  opacity: number
  scale: number
  offsetX: number
  offsetY: number
  duration: number
  elapsed: number
}

export function createLaneAnimation(
  duration = 0.3,
): LaneAnimationState {
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error('Invalid lane animation duration')
  }

  return {
    opacity: 1,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    duration,
    elapsed: 0,
  }
}

export function updateLaneAnimation(
  state: LaneAnimationState,
  deltaTime: number,
): LaneAnimationState {
  if (!Number.isFinite(deltaTime) || deltaTime < 0) {
    return state
  }

  return {
    ...state,
    elapsed: Math.min(
      state.duration,
      state.elapsed + deltaTime,
    ),
  }
}

export function getLaneAnimationProgress(
  state: LaneAnimationState,
): number {
  return Math.min(1, state.elapsed / state.duration)
}

export function resetLaneAnimation(
  duration = 0.3,
): LaneAnimationState {
  return createLaneAnimation(duration)
}
