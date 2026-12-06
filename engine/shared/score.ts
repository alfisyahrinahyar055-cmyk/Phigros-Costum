export interface ScoreState {
    score: number
    combo: number
    maxCombo: number
    perfect: number
    good: number
    miss: number
}

export function createScoreState(): ScoreState {
    return {
        score: 0,
        combo: 0,
        maxCombo: 0,
        perfect: 0,
        good: 0,
        miss: 0,
    }
}

export function applyJudgment(
    state: ScoreState,
    judgment: "PERFECT" | "GOOD" | "MISS",
): ScoreState {
    const next = { ...state }

    if (judgment === "PERFECT") {
        next.perfect++
        next.combo++
        next.score += 1000
    } else if (judgment === "GOOD") {
        next.good++
        next.combo++
        next.score += 500
    } else {
        next.miss++
        next.combo = 0
    }

    next.maxCombo = Math.max(next.maxCombo, next.combo)

    return next
}
