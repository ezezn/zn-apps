import { getCollectionDatabases } from './collectionDatabases.js'
import { normalizeSpec } from '../helpers/spec.js'

/** Persistencia de la especificación en la base de estructura de la colección. */
export const structureRepository = {
  async load(projectName) {
    const { structure } = getCollectionDatabases(projectName)
    const record = await structure.table('spec').get(projectName)
    return record ? normalizeSpec(record) : null
  },

  async save(projectName, spec) {
    const { structure } = getCollectionDatabases(projectName)
    const record = normalizeSpec({ ...spec, projectName, id: projectName })
    await structure.table('spec').put(record)
    return record
  }
}
