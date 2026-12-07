import type { ChartData } from './chartValidator'

export interface ChartIntegrityIssue {
  code: string
  message: string
  noteId?: string
}

export interface ChartIntegrityResult {
  valid: boolean
  issues: ChartIntegrityIssue[]
}

export function checkChartIntegrity(
  chart: ChartData,
): ChartIntegrityResult {
  const issues: ChartIntegrityIssue[] = []
  const usedIds = new Set<string>()

  if (!Number.isFinite(chart.metadata.duration) ||
      chart.metadata.duration <= 0) {
    issues.push({
      code: 'INVALID_DURATION',
      message: 'Chart duration must be greater than zero.',
    })
  }

  for (const note of chart.notes) {
    if (!note.id.trim()) {
      issues.push({
        code: 'EMPTY_NOTE_ID',
        message: 'A note has an empty ID.',
      })
    } else if (usedIds.has(note.id)) {
      issues.push({
        code: 'DUPLICATE_NOTE_ID',
        message: 'Duplicate note ID detected.',
        noteId: note.id,
      })
    }

    usedIds.add(note.id)

    if (!Number.isFinite(note.time) || note.time < 0) {
      issues.push({
        code: 'INVALID_NOTE_TIME',
        message: 'Note time must be a non-negative number.',
        noteId: note.id,
      })
    }

    if (
      !Number.isFinite(note.positionX) ||
      !Number.isFinite(note.positionY)
    ) {
      issues.push({
        code: 'INVALID_NOTE_POSITION',
        message: 'Note position must contain finite numbers.',
        noteId: note.id,
      })
    }

    if (
      note.type === 'HOLD' &&
      (
        !Number.isFinite(note.duration) ||
        (note.duration ?? 0) <= 0
      )
    ) {
      issues.push({
        code: 'INVALID_HOLD_DURATION',
        message: 'Hold duration must be greater than zero.',
        noteId: note.id,
      })
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  }
}
