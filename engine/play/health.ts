export interface HealthState {
  health: number
  maxHealth: number
  failed: boolean
}

export interface HealthConfig {
  perfectRecovery: number
  goodRecovery: number
  badDamage: number
  missDamage: number
}

export const defaultHealthConfig: HealthConfig = {
  perfectRecovery: 0.5,
  goodRecovery: 0.2,
  badDamage: 2,
  missDamage: 5,
}

export function createHealth(
  maxHealth = 100,
): HealthState {
  if (!Number.isFinite(maxHealth) || maxHealth <= 0) {
    throw new Error('Invalid maximum health')
  }

  return {
    health: maxHealth,
    maxHealth,
    failed: false,
  }
}

export function updateHealth(
  state: HealthState,
  judgement: 'PERFECT' | 'GOOD' | 'BAD' | 'MISS',
  config: HealthConfig = defaultHealthConfig,
): HealthState {
  if (state.failed) {
    return state
  }

  let change = 0

  switch (judgement) {
    case 'PERFECT':
      change = config.perfectRecovery
      break
    case 'GOOD':
      change = config.goodRecovery
      break
    case 'BAD':
      change = -config.badDamage
      break
    case 'MISS':
      change = -config.missDamage
      break
  }

  const health = Math.max(
    0,
    Math.min(state.maxHealth, state.health + change),
  )

  return {
    ...state,
    health,
    failed: health <= 0,
  }
}
