export type JudgmentType = "PERFECT" | "GOOD" | "MISS"

export interface JudgmentConfig {
    perfectWindow: number
    goodWindow: number
}

export function calculateJudgment(
    difference: number,
    config: JudgmentConfig,
): JudgmentType {
    const timing = Math.abs(difference)

    if (timing <= config.perfectWindow) {
        return "PERFECT"
    }

    if (timing <= config.goodWindow) {
        return "GOOD"
    }

    return "MISS"
}
