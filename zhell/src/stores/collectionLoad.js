import { loadCollection } from '../db/collectionManager.js'

/**
 * Carga la especificación de una colección y clasifica el resultado. Los stores
 * del editor y del ejecutor comparten así el manejo de "no encontrada" y de
 * error de lectura, y sólo aportan sus claves i18n y su estado propio.
 *
 * Devuelve `{ status: 'ok', entry, spec }`, `{ status: 'missing', error }` o
 * `{ status: 'error', error }`.
 */
export async function readCollection(projectName, { notFoundKey, errorKey }) {
  try {
    const { entry, spec } = await loadCollection(projectName)
    if (!entry || !spec) return { status: 'missing', error: notFoundKey }
    return { status: 'ok', entry, spec }
  } catch {
    return { status: 'error', error: errorKey }
  }
}
