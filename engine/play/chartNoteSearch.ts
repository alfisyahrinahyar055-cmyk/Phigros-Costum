import type { ChartData } from './chartValidator'

export type ChartNoteType =
  | 'NOTE'
  | 'HOLD'
  | 'FLICK'

export function findNoteById(
  chart: ChartData,
  id: string,
) {
  return chart.notes.find(
    (note) => note.id === id,
  ) ?? null
}

export function findNotesByType(
  chart: ChartData,
  type: ChartNoteType,
) {
  return chart.notes.filter(
    (note) => note.type === type,
  )
}

export function findNotesByTimeRange(
  chart: ChartData,
  startTime: number,
  endTime: number,
) {
  if (
    !Number.isFinite(startTime) ||
    !Number.isFinite(endTime) ||
    startTime > endTime
  ) {
    return []
  }

  return chart.notes.filter(
    (note) =>
      note.time >= startTime &&
      note.time <= endTime,
  )
}

export function countNotesByType(
  chart: ChartData,
): Record<ChartNoteType, number> {
  return {
    NOTE: chart.notes.filter(
      (note) => note.type === 'NOTE',
    ).length,
    HOLD: chart.notes.filter(
      (note) => note.type === 'HOLD',
    ).length,
    FLICK: chart.notes.filter(
      (note) => note.type === 'FLICK',
    ).length,
  }
}
