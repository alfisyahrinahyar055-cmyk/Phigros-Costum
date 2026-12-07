export interface ChartMetadata {
  id: string
  title: string
  artist: string
  charter: string
  difficulty: string
  level: number
  bpm: number
  duration: number
  noteCount: number
  description: string
  version: number
}

export function createChartMetadata(
  metadata: ChartMetadata,
): ChartMetadata {
  if (
    !metadata.id.trim() ||
    !metadata.title.trim() ||
    !metadata.artist.trim() ||
    !metadata.charter.trim() ||
    !metadata.difficulty.trim()
  ) {
    throw new Error('Required chart metadata is missing')
  }

  if (
    !Number.isFinite(metadata.level) ||
    metadata.level <= 0 ||
    !Number.isFinite(metadata.bpm) ||
    metadata.bpm <= 0 ||
    !Number.isFinite(metadata.duration) ||
    metadata.duration <= 0 ||
    !Number.isInteger(metadata.noteCount) ||
    metadata.noteCount < 0 ||
    !Number.isInteger(metadata.version) ||
    metadata.version < 1
  ) {
    throw new Error('Invalid chart metadata values')
  }

  return { ...metadata }
}

export function updateChartMetadata(
  metadata: ChartMetadata,
  changes: Partial<ChartMetadata>,
): ChartMetadata {
  return createChartMetadata({
    ...metadata,
    ...changes,
  })
}

export function getChartDisplayName(
  metadata: ChartMetadata,
): string {
  return `${metadata.title} - ${metadata.difficulty} ${metadata.level}`
}
