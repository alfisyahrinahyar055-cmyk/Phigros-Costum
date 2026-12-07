import type {
  CatalogLevel,
  CatalogItem,
} from './catalogTypes'

export type SubmissionStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'PUBLISHED'
  | 'REJECTED'

export interface LevelSubmission {
  id: string
  type: 'LEVEL'
  authorId: string
  status: SubmissionStatus
  data: CatalogLevel
  chartFile: string
  createdAt: string
  updatedAt: string
}

export interface ItemSubmission {
  id: string
  type: 'ITEM'
  authorId: string
  status: SubmissionStatus
  data: CatalogItem
  assetFile: string
  createdAt: string
  updatedAt: string
}

export type CatalogSubmission =
  | LevelSubmission
  | ItemSubmission

export function canPublishSubmission(
  submission: CatalogSubmission,
): boolean {
  if (
    !submission.id.trim() ||
    !submission.authorId.trim()
  ) {
    return false
  }

  if (submission.status === 'PUBLISHED') {
    return false
  }

  if (submission.type === 'LEVEL') {
    return (
      submission.data.title.trim().length > 0 &&
      submission.data.artist.trim().length > 0 &&
      submission.chartFile.trim().length > 0
    )
  }

  return (
    submission.data.name.trim().length > 0 &&
    submission.assetFile.trim().length > 0
  )
}
