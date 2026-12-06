export const ENGINE_INFO = {
    name: "Phigros Costum",
    version: "0.1.0",
    author: "Phigros Costum Team",
}

export const GAME_CONFIG = {
    defaultSpeed: 1,
    defaultNoteSize: 1,
    dynamicJudgmentLine: true,
    mvBackground: true,
    particleEffects: true,
    criticalEffects: true,
}

export const NOTE_TYPES = [
    "TAP",
    "HOLD",
    "FLICK",
    "DRAG",
    "TRACE",
] as const

export const VISUAL_CONFIG = {
    background: "original-mv",
    judgmentLine: "dynamic",
    noteStyle: "phigros-inspired",
    glow: true,
    animations: true,
    particles: true,
}

export const JUDGMENT_CONFIG = {
    perfect: true,
    good: true,
    miss: true,
    critical: true,
}
