export interface ChartNote {
  id: string
  type: 'NOTE' | 'HOLD' | 'FLICK'
  time: number
  x: number
  y: number
  duration?: number
}

export interface ChartData {
  title: string
  artist: string
  difficulty: string
  level: number
  bpm: number
  notes: ChartNote[]
}

export interface ChartValidationResult {
  valid: boolean
  errors: string[]
}

export function validateChart(
  chart: ChartData,
): ChartValidationResult {
  const errors: string[] = []

  if (!chart.title.trim()) {
    errors.push('Chart title is required')
  }

  if (!chart.artist.trim()) {
    errors.push('Chart artist is required')
  }

  if (!chart.difficulty.trim()) {
    errors.push('Chart difficulty is required')
  }

  if (
    !Number.isFinite(chart.level) ||
    chart.level <= 0
  ) {
    errors.push('Invalid chart level')
  }

  if (
    !Number.isFinite(chart.bpm) ||
    chart.bpm <= 0
  ) {
    errors.push('Invalid chart BPM')
  }

  if (!Array.isArray(chart.notes)) {
    errors.push('Chart notes must be an array')

    return {
      valid: false,
      errors,
    }
  }

  const noteIds = new Set<string>()

  for (const [index, note] of chart.notes.entries()) {
    if (!note.id.trim()) {
      errors.push(`Note ${index}: missing ID`)
    } else if (noteIds.has(note.id)) {
      errors.push(`Note ${index}: duplicate ID`)
    }

    noteIds.add(note.id)

    if (
      !['NOTE', 'HOLD', 'FLICK'].includes(note.type)
    ) {
      errors.push(`Note ${index}: invalid type`)
    }

    if (
      !Number.isFinite(note.time) ||
      note.time < 0
    ) {
      errors.push(`Note ${index}: invalid time`)
    }

    if (
      !Number.isFinite(note.x) ||
      !Number.isFinite(note.y)
    ) {
      errors.push(`Note ${index}: invalid position`)
    }

    if (
      note.type === 'HOLD' &&
      (
        !Number.isFinite(note.duration) ||
        (note.duration ?? 0) <= 0
      )
    ) {
      errors.push(`Note ${index}: invalid hold duration`)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
