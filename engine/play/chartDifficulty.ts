import type { ChartStatistics } from './chartStatistics'

export type DifficultyRating =
  | 'EASY'
  | 'NORMAL'
  | 'HARD'
  | 'VERY_HARD'
  | 'EXTREME'

export interface ChartDifficulty {
  rating: DifficultyRating
  densityScore: number
  holdScore: number
  flickScore: number
  totalScore: number
}

export function calculateChartDifficulty(
  statistics: ChartStatistics,
): ChartDifficulty {
  const densityScore = Math.min(
    50,
    statistics.averageNotesPerSecond * 10,
  )

  const holdScore = Math.min(
    20,
    statistics.holdNotes * 0.2,
  )

  const flickScore = Math.min(
    30,
    statistics.flickNotes * 0.3,
  )

  const totalScore =
    densityScore + holdScore + flickScore

  let rating: DifficultyRating

  if (totalScore < 15) {
    rating = 'EASY'
  } else if (totalScore < 30) {
    rating = 'NORMAL'
  } else if (totalScore < 50) {
    rating = 'HARD'
  } else if (totalScore < 75) {
    rating = 'VERY_HARD'
  } else {
    rating = 'EXTREME'
  }

  return {
    rating,
    densityScore,
    holdScore,
    flickScore,
    totalScore,
  }
}
