import Dexie from 'dexie'
import { isValidProjectName } from '../helpers/projectName.js'

/**
 * Aislamiento por colección: cada proyecto vive en su propia "carpeta" lógica
 * `zhell/<projectName>/` y dentro de ella se abren dos bases Dexie separadas:
 *   - `structure`: especificación de la colección (tipos, campos, listas, permisos).
 *   - `data`: documentos reales creados según esa especificación.
 *
 * Las instancias abiertas se cachean por `projectName` para reutilizarlas sin
 * reabrir IndexedDB en cada operación.
 */

const openDatabases = new Map()

/** Nombres lógicos y reales de la carpeta aislada de una colección. */
export function collectionDatabaseNames(projectName) {
  const folder = `zhell/${projectName}`
  return {
    folder,
    structure: `${folder}/structure`,
    data: `${folder}/data`
  }
}

export function getCollectionDatabases(projectName) {
  if (!isValidProjectName(projectName)) {
    throw new Error('Identificador de proyecto inválido')
  }
  if (openDatabases.has(projectName)) return openDatabases.get(projectName)

  const names = collectionDatabaseNames(projectName)

  const structure = new Dexie(names.structure)
  structure.version(1).stores({
    spec: 'id, projectName'
  })

  const data = new Dexie(names.data)
  data.version(1).stores({
    documents: '++id, typeId, name, createdAt, updatedAt, createdBy'
  })

  const databases = { projectName, names, structure, data }
  openDatabases.set(projectName, databases)
  return databases
}

export function closeCollectionDatabases(projectName) {
  const databases = openDatabases.get(projectName)
  if (!databases) return
  databases.structure.close()
  databases.data.close()
  openDatabases.delete(projectName)
}

/** Cierra y elimina las dos bases de una colección (y limpia la caché). */
export async function deleteCollectionDatabases(projectName) {
  if (!isValidProjectName(projectName)) return
  const names = collectionDatabaseNames(projectName)
  closeCollectionDatabases(projectName)
  await Dexie.delete(names.structure)
  await Dexie.delete(names.data)
}

export function isCollectionOpen(projectName) {
  return openDatabases.has(projectName)
}
