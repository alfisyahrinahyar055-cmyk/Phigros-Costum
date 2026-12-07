import type {
  CatalogLevel,
  CatalogItem,
} from './catalogTypes'

export interface CatalogManagerState {
  levels: CatalogLevel[]
  items: CatalogItem[]
}

export function createCatalogManager(): CatalogManagerState {
  return {
    levels: [],
    items: [],
  }
}

export function addCatalogLevel(
  state: CatalogManagerState,
  level: CatalogLevel,
): CatalogManagerState {
  if (
    !level.id.trim() ||
    !level.title.trim() ||
    state.levels.some((item) => item.id === level.id)
  ) {
    throw new Error('Invalid or duplicate level')
  }

  return {
    ...state,
    levels: [...state.levels, { ...level }],
  }
}

export function addCatalogItem(
  state: CatalogManagerState,
  item: CatalogItem,
): CatalogManagerState {
  if (
    !item.id.trim() ||
    !item.name.trim() ||
    state.items.some((entry) => entry.id === item.id)
  ) {
    throw new Error('Invalid or duplicate item')
  }

  return {
    ...state,
    items: [...state.items, { ...item }],
  }
}

export function removeCatalogLevel(
  state: CatalogManagerState,
  id: string,
): CatalogManagerState {
  return {
    ...state,
    levels: state.levels.filter(
      (level) => level.id !== id,
    ),
  }
}

export function removeCatalogItem(
  state: CatalogManagerState,
  id: string,
): CatalogManagerState {
  return {
    ...state,
    items: state.items.filter(
      (item) => item.id !== id,
    ),
  }
}

export function searchCatalogLevels(
  state: CatalogManagerState,
  query: string,
): CatalogLevel[] {
  const keyword = query.trim().toLowerCase()

  return state.levels.filter((level) =>
    `${level.title} ${level.artist} ${level.charter}`
      .toLowerCase()
      .includes(keyword),
  )
}

export function searchCatalogItems(
  state: CatalogManagerState,
  query: string,
): CatalogItem[] {
  const keyword = query.trim().toLowerCase()

  return state.items.filter((item) =>
    `${item.name} ${item.description}`
      .toLowerCase()
      .includes(keyword),
  )
}
