export interface JudgementLineState {
  x: number
  y: number
  rotation: number
  length: number
  thickness: number
  opacity: number
  visible: boolean
}

export interface JudgementLineConfig {
  minOpacity: number
  maxOpacity: number
  minThickness: number
  maxThickness: number
}

export const defaultJudgementLineConfig: JudgementLineConfig = {
  minOpacity: 0,
  maxOpacity: 1,
  minThickness: 1,
  maxThickness: 6,
}

export function createJudgementLine(
  x = 0,
  y = 0,
  length = 800,
): JudgementLineState {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(length) ||
    length <= 0
  ) {
    throw new Error('Invalid judgement line settings')
  }

  return {
    x,
    y,
    rotation: 0,
    length,
    thickness: 2,
    opacity: 1,
    visible: true,
  }
}

export function updateJudgementLine(
  state: JudgementLineState,
  changes: Partial<JudgementLineState>,
): JudgementLineState {
  const next = {
    ...state,
    ...changes,
  }

  if (
    !Number.isFinite(next.x) ||
    !Number.isFinite(next.y) ||
    !Number.isFinite(next.rotation) ||
    !Number.isFinite(next.length) ||
    next.length <= 0 ||
    !Number.isFinite(next.thickness) ||
    next.thickness <= 0 ||
    !Number.isFinite(next.opacity) ||
    next.opacity < 0 ||
    next.opacity > 1
  ) {
    throw new Error('Invalid judgement line update')
  }

  return next
}

export function setJudgementLinePosition(
  state: JudgementLineState,
  x: number,
  y: number,
): JudgementLineState {
  return updateJudgementLine(state, { x, y })
}

export function setJudgementLineRotation(
  state: JudgementLineState,
  rotation: number,
): JudgementLineState {
  return updateJudgementLine(state, { rotation })
}

export function setJudgementLineVisibility(
  state: JudgementLineState,
  visible: boolean,
): JudgementLineState {
  return {
    ...state,
    visible,
  }
}

export function setJudgementLineAppearance(
  state: JudgementLineState,
  opacity: number,
  thickness: number,
): JudgementLineState {
  return updateJudgementLine(state, {
    opacity,
    thickness,
  })
}

export function resetJudgementLine(): JudgementLineState {
  return createJudgementLine()
}
