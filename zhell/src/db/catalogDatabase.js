import Dexie from 'dexie'

/**
 * Base de datos compartida del catálogo de colecciones de Zhell.
 * Guarda el registro general (metadatos, permisos y referencia a la carpeta
 * lógica aislada de cada colección). Los datos de las colecciones no viven aquí.
 */
export const CATALOG_DB_NAME = 'zhell-catalog'

export function createCatalogDatabase(name = CATALOG_DB_NAME) {
  const db = new Dexie(name)
  db.version(1).stores({
    collections: 'projectName, displayName, createdBy, updatedAt'
  })
  return db
}

export const catalogDb = createCatalogDatabase()
