import { catalogDb } from './catalogDatabase.js'

/** Acceso a la tabla `collections` del catálogo compartido. */
export const catalogRepository = {
  async list() {
    const entries = await catalogDb.collections.toArray()
    return entries.sort((a, b) => String(a.displayName).localeCompare(String(b.displayName), 'es'))
  },

  async get(projectName) {
    if (!projectName) return null
    const entry = await catalogDb.collections.get(projectName)
    return entry ?? null
  },

  async put(entry) {
    await catalogDb.collections.put(entry)
    return entry
  },

  async remove(projectName) {
    await catalogDb.collections.delete(projectName)
  }
}
