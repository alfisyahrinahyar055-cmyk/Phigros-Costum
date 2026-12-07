export interface Particle {
  x: number
  y: number
  velocityX: number
  velocityY: number
  life: number
  maxLife: number
  size: number
  opacity: number
}

export interface ParticleEffectState {
  particles: Particle[]
  active: boolean
}

export function createParticle(
  x: number,
  y: number,
  velocityX: number,
  velocityY: number,
  life = 0.5,
  size = 4,
): Particle {
  if (
    ![x, y, velocityX, velocityY, life, size].every(Number.isFinite) ||
    life <= 0 ||
    size <= 0
  ) {
    throw new Error('Invalid particle settings')
  }

  return {
    x,
    y,
    velocityX,
    velocityY,
    life,
    maxLife: life,
    size,
    opacity: 1,
  }
}

export function createParticleEffect(): ParticleEffectState {
  return {
    particles: [],
    active: true,
  }
}

export function addParticle(
  state: ParticleEffectState,
  particle: Particle,
): ParticleEffectState {
  if (!state.active) {
    return state
  }

  return {
    ...state,
    particles: [...state.particles, particle],
  }
}

export function updateParticleEffect(
  state: ParticleEffectState,
  deltaTime: number,
): ParticleEffectState {
  if (!Number.isFinite(deltaTime) || deltaTime < 0) {
    return state
  }

  const particles = state.particles
    .map((particle) => {
      const life = Math.max(0, particle.life - deltaTime)

      return {
        ...particle,
        x: particle.x + particle.velocityX * deltaTime,
        y: particle.y + particle.velocityY * deltaTime,
        life,
        opacity: life / particle.maxLife,
      }
    })
    .filter((particle) => particle.life > 0)

  return {
    ...state,
    particles,
  }
}

export function clearParticleEffect(): ParticleEffectState {
  return {
    particles: [],
    active: false,
  }
}
