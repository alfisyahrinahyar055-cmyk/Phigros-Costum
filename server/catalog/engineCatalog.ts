export interface EngineCatalogEntry {
  id: string
  name: string
  title: string
  version: string
  description: string
  author: string
  thumbnail?: string
  engineUrl: string
  createdAt: string
  updatedAt: string
}

export interface EngineCatalogState {
  engines: EngineCatalogEntry[]
}

export function createEngineCatalog(): EngineCatalogState {
  return {
    engines: [],
  }
}

export function addEngine(
  state: EngineCatalogState,
  engine: EngineCatalogEntry,
): EngineCatalogState {
  if (
    !engine.id.trim() ||
    !engine.name.trim() ||
    !engine.version.trim() ||
    !engine.engineUrl.trim() ||
    state.engines.some((item) => item.id === engine.id)
  ) {
    throw new Error('Invalid or duplicate engine')
  }

  return {
    engines: [
      ...state.engines,
      { ...engine },
    ],
  }
}

export function removeEngine(
  state: EngineCatalogState,
  id: string,
): EngineCatalogState {
  return {
    engines: state.engines.filter(
      (engine) => engine.id !== id,
    ),
  }
}

export function findEngine(
  state: EngineCatalogState,
  id: string,
): EngineCatalogEntry | null {
  return state.engines.find(
    (engine) => engine.id === id,
  ) ?? null
}

export function searchEngines(
  state: EngineCatalogState,
  query: string,
): EngineCatalogEntry[] {
  const keyword = query.trim().toLowerCase()

  return state.engines.filter((engine) =>
    `${engine.name} ${engine.title} ${engine.author}`
      .toLowerCase()
      .includes(keyword),
  )
}
