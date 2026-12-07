export type GameStatus =
  | 'READY'
  | 'PLAYING'
  | 'PAUSED'
  | 'FINISHED'
  | 'FAILED'

export interface GameState {
  status: GameStatus
  elapsedTime: number
}

export const initialGameState: GameState = {
  status: 'READY',
  elapsedTime: 0,
}

export function startGame(
  state: GameState,
): GameState {
  if (state.status !== 'READY') {
    return state
  }

  return {
    ...state,
    status: 'PLAYING',
  }
}

export function updateGameTime(
  state: GameState,
  deltaTime: number,
): GameState {
  if (
    state.status !== 'PLAYING' ||
    !Number.isFinite(deltaTime) ||
    deltaTime < 0
  ) {
    return state
  }

  return {
    ...state,
    elapsedTime: state.elapsedTime + deltaTime,
  }
}

export function pauseGameState(
  state: GameState,
): GameState {
  if (state.status !== 'PLAYING') {
    return state
  }

  return {
    ...state,
    status: 'PAUSED',
  }
}

export function resumeGameState(
  state: GameState,
): GameState {
  if (state.status !== 'PAUSED') {
    return state
  }

  return {
    ...state,
    status: 'PLAYING',
  }
}

export function finishGame(
  state: GameState,
): GameState {
  if (state.status !== 'PLAYING') {
    return state
  }

  return {
    ...state,
    status: 'FINISHED',
  }
}

export function failGame(
  state: GameState,
): GameState {
  if (
    state.status !== 'PLAYING' &&
    state.status !== 'PAUSED'
  ) {
    return state
  }

  return {
    ...state,
    status: 'FAILED',
  }
    }
