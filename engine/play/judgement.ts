
export type JudgementResult =
  | 'PERFECT'
  | 'GOOD'
  | 'BAD'
  | 'MISS'

export interface JudgementConfig {
  perfectWindow: number
  goodWindow: number
  badWindow: number
}

export const defaultJudgementConfig: JudgementConfig = {
  perfectWindow: 0.05,
  goodWindow: 0.10,
  badWindow: 0.15,
}

export function calculateJudgement(
  difference: number,
  config: JudgementConfig = defaultJudgementConfig,
): JudgementResult {
  const delta = Math.abs(difference)

  if (delta <= config.perfectWindow) {
    return 'PERFECT'
  }

  if (delta <= config.goodWindow) {
    return 'GOOD'
  }

  if (delta <= config.badWindow) {
    return 'BAD'
  }

  return 'MISS'
}
