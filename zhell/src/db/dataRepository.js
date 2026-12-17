import { getCollectionDatabases } from './collectionDatabases.js'

function documentsTable(projectName) {
  return getCollectionDatabases(projectName).data.table('documents')
}

function cleanDocument(document) {
  return {
    typeId: document.typeId,
    name: document.name,
    data: document.data ?? {},
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
    createdBy: document.createdBy
  }
}

/**
 * Persistencia de los documentos reales. Cada documento guarda sus atributos
 * predefinidos en campos propios y los atributos customizables dentro de `data`.
 */
export const dataRepository = {
  async listByType(projectName, typeId) {
    return documentsTable(projectName).where('typeId').equals(typeId).toArray()
  },

  async listAll(projectName) {
    return documentsTable(projectName).toArray()
  },

  async get(projectName, id) {
    return (await documentsTable(projectName).get(id)) ?? null
  },

  async create(projectName, typeId, payload, { user, now }) {
    const record = {
      typeId,
      name: payload.name,
      data: payload.data ?? {},
      createdAt: now,
      updatedAt: now,
      createdBy: String(user?.id ?? '')
    }
    const id = await documentsTable(projectName).add(record)
    return { id, ...record }
  },

  async update(projectName, id, payload, now) {
    const table = documentsTable(projectName)
    const existing = await table.get(id)
    if (!existing) return null
    const next = {
      ...existing,
      name: payload.name,
      data: payload.data ?? {},
      updatedAt: now
    }
    await table.put(next)
    return next
  },

  async remove(projectName, id) {
    await documentsTable(projectName).delete(id)
  },

  async removeByType(projectName, typeId) {
    await documentsTable(projectName).where('typeId').equals(typeId).delete()
  },

  /** Inserta documentos copiados (por ejemplo al renombrar el proyecto). */
  async bulkAdd(projectName, documents) {
    if (!documents.length) return
    await documentsTable(projectName).bulkAdd(documents.map(cleanDocument))
  }
}
