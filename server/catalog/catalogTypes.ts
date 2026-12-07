export type CatalogCategory =
  | 'levels'
  | 'items'
  | 'engines'
  | 'users'

export interface CatalogUser {
  id: string
  username: string
  displayName: string
  avatar?: string
  bio: string
  createdAt: string
  role: 'user' | 'moderator' | 'owner'
  isPublic: boolean
}

export interface CatalogLevel {
  id: string
  title: string
  artist: string
  charter: string
  difficulty: string
  level: number
  cover?: string
  description: string
}

export interface CatalogItem {
  id: string
  name: string
  description: string
  thumbnail?: string
  authorId: string
}

export interface CatalogEngine {
  id: string
  name: string
  version: string
  description: string
  author: string
}

export interface CatalogEntry {
  id: string
  category: CatalogCategory
  title: string
  description: string
  authorId?: string
  createdAt: string
  }
