import type { ChartData } from './chartValidator'

export interface ChartPreviewNote {
  id: string
  type: 'NOTE' | 'HOLD' | 'FLICK'
  time: number
  endTime?: number
  positionX: number
  positionY: number
}

export interface ChartPreview {
  chartId: string
  title: string
  artist: string
  difficulty: string
  level: number
  notes: ChartPreviewNote[]
  duration: number
}

export function createChartPreview(
  chart: ChartData,
): ChartPreview {
  const notes: ChartPreviewNote[] = chart.notes.map(
    (note) => ({
      id: note.id,
      type: note.type,
      time: note.time,
      endTime:
        note.type === 'HOLD'
          ? note.time + (note.duration ?? 0)
          : undefined,
      positionX: note.positionX,
      positionY: note.positionY,
    }),
  )

  return {
    chartId: chart.metadata.id,
    title: chart.metadata.title,
    artist: chart.metadata.artist,
    difficulty: chart.metadata.difficulty,
    level: chart.metadata.level,
    notes,
    duration: chart.metadata.duration,
  }
}
