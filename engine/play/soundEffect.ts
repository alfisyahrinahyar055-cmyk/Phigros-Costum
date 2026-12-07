export type SoundEffectType =
  | 'NOTE'
  | 'HOLD'
  | 'FLICK'
  | 'PHIGROS_TICK'

export interface SoundEffect {
  id: string
  type: SoundEffectType
  volume: number
  enabled: boolean
}

export interface SoundEffectState {
  effects: SoundEffect[]
  masterVolume: number
}

export function createSoundEffectState(): SoundEffectState {
  return {
    effects: [
      {
        id: 'note',
        type: 'NOTE',
        volume: 1,
        enabled: true,
      },
      {
        id: 'hold',
        type: 'HOLD',
        volume: 1,
        enabled: true,
      },
      {
        id: 'flick',
        type: 'FLICK',
        volume: 1,
        enabled: true,
      },
      {
        id: 'phigros-tick',
        type: 'PHIGROS_TICK',
        volume: 1,
        enabled: true,
      },
    ],
    masterVolume: 1,
  }
}

export function registerSoundEffect(
  state: SoundEffectState,
  effect: SoundEffect,
): SoundEffectState {
  if (
    !effect.id.trim() ||
    state.effects.some((item) => item.id === effect.id) ||
    !Number.isFinite(effect.volume) ||
    effect.volume < 0 ||
    effect.volume > 1
  ) {
    throw new Error('Invalid sound effect')
  }

  return {
    ...state,
    effects: [
      ...state.effects,
      { ...effect },
    ],
  }
}

export function setSoundEffectEnabled(
  state: SoundEffectState,
  id: string,
  enabled: boolean,
): SoundEffectState {
  return {
    ...state,
    effects: state.effects.map((effect) =>
      effect.id === id
        ? { ...effect, enabled }
        : effect,
    ),
  }
}

export function setSoundEffectVolume(
  state: SoundEffectState,
  volume: number,
): SoundEffectState {
  if (
    !Number.isFinite(volume) ||
    volume < 0 ||
    volume > 1
  ) {
    throw new Error('Invalid sound effect volume')
  }

  return {
    ...state,
    masterVolume: volume,
  }
}

export function setIndividualSoundVolume(
  state: SoundEffectState,
  id: string,
  volume: number,
): SoundEffectState {
  if (
    !Number.isFinite(volume) ||
    volume < 0 ||
    volume > 1
  ) {
    throw new Error('Invalid sound effect volume')
  }

  return {
    ...state,
    effects: state.effects.map((effect) =>
      effect.id === id
        ? { ...effect, volume }
        : effect,
    ),
  }
}

export function getSoundEffectVolume(
  state: SoundEffectState,
  id: string,
): number {
  const effect = state.effects.find(
    (item) => item.id === id,
  )

  if (!effect || !effect.enabled) {
    return 0
  }

  return effect.volume * state.masterVolume
}

export function removeSoundEffect(
  state: SoundEffectState,
  id: string,
): SoundEffectState {
  return {
    ...state,
    effects: state.effects.filter(
      (effect) => effect.id !== id,
    ),
  }
}

export function resetSoundEffectState(): SoundEffectState {
  return createSoundEffectState()
}
