import type { ChartData } from './chartValidator'

export function sortChartNotes(
  chart: ChartData,
): ChartData {
  return {
    ...chart,
    notes: [...chart.notes].sort((a, b) => {
      if (a.time !== b.time) {
        return a.time - b.time
      }

      return a.id.localeCompare(b.id)
    }),
  }
}

export function getNotesAtTime(
  chart: ChartData,
  time: number,
  tolerance = 0.001,
) {
  if (
    !Number.isFinite(time) ||
    !Number.isFinite(tolerance) ||
    tolerance < 0
  ) {
    return []
  }

  return chart.notes.filter(
    (note) => Math.abs(note.time - time) <= tolerance,
  )
}

export function getNotesBetween(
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

  return chart.notes
    .filter(
      (note) =>
        note.time >= startTime &&
        note.time <= endTime,
    )
    .sort((a, b) => a.time - b.time)
}
