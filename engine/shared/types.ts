export type NoteType =
    | "TAP"
    | "HOLD"
    | "FLICK"
    | "DRAG"
    | "TRACE"

export interface NoteData {
    type: NoteType
    time: number
    lane: number
    duration?: number
}

export interface JudgmentResult {
    type: "PERFECT" | "GOOD" | "MISS"
    accuracy: number
    score: number
    combo: number
}
