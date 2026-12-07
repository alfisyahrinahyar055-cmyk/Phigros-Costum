export interface NoteMovementState {
  x: number
  y: number
  velocityX: number
  velocityY: number
  rotation: number
  speed: number
  active: boolean
}

export function createNoteMovement(
  x = 0,
  y = 0,
  speed = 1,
): NoteMovementState {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(speed) ||
    speed < 0
  ) {
    throw new Error('Invalid note movement settings')
  }

  return {
    x,
    y,
    velocityX: 0,
    velocityY: -speed,
    rotation: 0,
    speed,
    active: true,
  }
}

export function updateNoteMovement(
  state: NoteMovementState,
  deltaTime: number,
): NoteMovementState {
  if (
    !state.active ||
    !Number.isFinite(deltaTime) ||
    deltaTime < 0
  ) {
    return state
  }

  return {
    ...state,
    x: state.x + state.velocityX * deltaTime,
    y: state.y + state.velocityY * deltaTime,
  }
}

export function setNoteVelocity(
  state: NoteMovementState,
  velocityX: number,
  velocityY: number,
): NoteMovementState {
  if (
    !Number.isFinite(velocityX) ||
    !Number.isFinite(velocityY)
  ) {
    throw new Error('Invalid note velocity')
  }

  return {
    ...state,
    velocityX,
    velocityY,
  }
}

export function setNoteMovementSpeed(
  state: NoteMovementState,
  speed: number,
): NoteMovementState {
  if (!Number.isFinite(speed) || speed < 0) {
    throw new Error('Invalid note speed')
  }

  return {
    ...state,
    speed,
    velocityY: -speed,
  }
}

export function setNoteRotation(
  state: NoteMovementState,
  rotation: number,
): NoteMovementState {
  if (!Number.isFinite(rotation)) {
    throw new Error('Invalid note rotation')
  }

  return {
    ...state,
    rotation,
  }
}

export function stopNoteMovement(
  state: NoteMovementState,
): NoteMovementState {
  return {
    ...state,
    active: false,
  }
}

export function resetNoteMovement(
  x = 0,
  y = 0,
  speed = 1,
): NoteMovementState {
  return createNoteMovement(x, y, speed)
}
