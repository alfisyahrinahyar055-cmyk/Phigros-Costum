export type AudioChannel =
  | 'MUSIC'
  | 'SFX'
  | 'VOICE'

export interface AudioTrack {
  id: string
  channel: AudioChannel
  volume: number
  loop: boolean
  playing: boolean
  currentTime: number
  duration: number
}

export interface AudioManagerState {
  tracks: AudioTrack[]
  masterVolume: number
  muted: boolean
}

export function createAudioManager(): AudioManagerState {
  return {
    tracks: [],
    masterVolume: 1,
    muted: false,
  }
}

export function addAudioTrack(
  state: AudioManagerState,
  track: AudioTrack,
): AudioManagerState {
  if (
    !track.id.trim() ||
    state.tracks.some((item) => item.id === track.id)
  ) {
    throw new Error('Invalid or duplicate audio track ID')
  }

  return {
    ...state,
    tracks: [...state.tracks, { ...track }],
  }
}

export function setMasterVolume(
  state: AudioManagerState,
  volume: number,
): AudioManagerState {
  if (!Number.isFinite(volume) || volume < 0 || volume > 1) {
    throw new Error('Invalid master volume')
  }

  return {
    ...state,
    masterVolume: volume,
  }
}

export function setMuted(
  state: AudioManagerState,
  muted: boolean,
): AudioManagerState {
  return {
    ...state,
    muted,
  }
}

export function removeAudioTrack(
  state: AudioManagerState,
  id: string,
): AudioManagerState {
  return {
    ...state,
    tracks: state.tracks.filter((track) => track.id !== id),
  }
}
