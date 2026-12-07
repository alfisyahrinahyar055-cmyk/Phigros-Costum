export type NoteType =
    | 'TAP'
    | 'HOLD'
    | 'FLICK'
    | 'DRAG'
    | 'TRACE'

export interface NoteData {
    type: NoteType
    time: number
    lane: number
    duration?: number
    endTime?: number
    startPosition?: {
        x: number
        y: number
    }
    endPosition?: {
        x: number
        y: number
    }
  }
