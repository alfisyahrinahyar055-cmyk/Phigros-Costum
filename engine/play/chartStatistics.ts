import type { ChartData } from './chartValidator'

export interface ChartStatistics {
  totalNotes: number
  tapNotes: number
  holdNotes: number
  flickNotes: number
  totalHoldDuration: number
  averageNotesPerSecond: number
  density: number
}

export function calculateChartStatistics(
  chart: ChartData,
): ChartStatistics {
  const notes = chart.notes

  const tapNotes = notes.filter(
    (note) => note.type === 'NOTE',
  ).length

  const holdNotes = notes.filter(
    (note) => note.type === 'HOLD',
  ).length

  const flickNotes = notes.filter(
    (note) => note.type === 'FLICK',
  ).length

  const totalNotes = notes.length

  const totalHoldDuration = notes.reduce(
    (total, note) =>
      total +
      (note.type === 'HOLD'
        ? Math.max(0, note.duration ?? 0)
        : 0),
    0,
  )

  const durationSeconds = Math.max(
    0,
    chart.metadata.duration,
  )

  const averageNotesPerSecond =
    durationSeconds > 0
      ? totalNotes / durationSeconds
      : 0

  const density =
    durationSeconds > 0
      ? totalNotes / (durationSeconds / 60)
      : 0

  return {
    totalNotes,
    tapNotes,
    holdNotes,
    flickNotes,
    totalHoldDuration,
    averageNotesPerSecond,
    density,
  }
}
