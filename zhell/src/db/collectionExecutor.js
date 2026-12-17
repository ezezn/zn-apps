import { dataRepository } from './dataRepository.js'

/**
 * Fachada de datos que consume el ejecutor. Mantiene desacoplada la UI y los
 * stores del repositorio concreto; todas las operaciones se aíslan por el
 * `projectName` de la colección.
 */
export async function listDocuments(projectName, typeId) {
  return dataRepository.listByType(projectName, typeId)
}

export async function createDocument(projectName, typeId, payload, options) {
  return dataRepository.create(projectName, typeId, payload, options)
}

export async function updateDocument(projectName, id, payload, now) {
  return dataRepository.update(projectName, id, payload, now)
}

export async function deleteDocument(projectName, id) {
  await dataRepository.remove(projectName, id)
}
