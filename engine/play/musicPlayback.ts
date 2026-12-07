export type MusicPlaybackStatus =
  | 'STOPPED'
  | 'PLAYING'
  | 'PAUSED'
  | 'FINISHED'

export interface MusicPlaybackState {
  status: MusicPlaybackStatus
  currentTime: number
  duration: number
  playbackRate: number
  loop: boolean
}

export function createMusicPlayback(
  duration: number,
  loop = false,
): MusicPlaybackState {
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error('Invalid music duration')
  }

  return {
    status: 'STOPPED',
    currentTime: 0,
    duration,
    playbackRate: 1,
    loop,
  }
}

export function playMusic(
  state: MusicPlaybackState,
): MusicPlaybackState {
  if (state.status === 'FINISHED') {
    return {
      ...state,
      status: 'PLAYING',
      currentTime: 0,
    }
  }

  return {
    ...state,
    status: 'PLAYING',
  }
}

export function pauseMusic(
  state: MusicPlaybackState,
): MusicPlaybackState {
  if (state.status !== 'PLAYING') return state

  return {
    ...state,
    status: 'PAUSED',
  }
}

export function stopMusic(
  state: MusicPlaybackState,
): MusicPlaybackState {
  return {
    ...state,
    status: 'STOPPED',
    currentTime: 0,
  }
}

export function updateMusicPlayback(
  state: MusicPlaybackState,
  deltaTime: number,
): MusicPlaybackState {
  if (
    state.status !== 'PLAYING' ||
    !Number.isFinite(deltaTime) ||
    deltaTime < 0
  ) {
    return state
  }

  const nextTime =
    state.currentTime + deltaTime * state.playbackRate

  if (nextTime < state.duration) {
    return {
      ...state,
      currentTime: nextTime,
    }
  }

  if (state.loop) {
    return {
      ...state,
      currentTime: nextTime % state.duration,
    }
  }

  return {
    ...state,
    currentTime: state.duration,
    status: 'FINISHED',
  }
}

export function setPlaybackRate(
  state: MusicPlaybackState,
  rate: number,
): MusicPlaybackState {
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('Invalid playback rate')
  }

  return {
    ...state,
    playbackRate: rate,
  }
    }
