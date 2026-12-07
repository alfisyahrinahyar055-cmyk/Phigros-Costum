export interface PauseState {
  paused: boolean
  pauseCount: number
  elapsedBeforePause: number
}

export const initialPauseState: PauseState = {
  paused: false,
  pauseCount: 0,
  elapsedBeforePause: 0,
}

export function pauseGame(
  state: PauseState,
  elapsedTime: number,
): PauseState {
  if (state.paused || !Number.isFinite(elapsedTime) || elapsedTime < 0) {
    return state
  }

  return {
    paused: true,
    pauseCount: state.pauseCount + 1,
    elapsedBeforePause: elapsedTime,
  }
}

export function resumeGame(
  state: PauseState,
): PauseState {
  if (!state.paused) {
    return state
  }

  return {
    ...state,
    paused: false,
  }
}

export function resetPause(): PauseState {
  return { ...initialPauseState }
}
