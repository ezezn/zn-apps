import {
  deleteCollectionDatabases,
  collectionDatabaseNames
} from './collectionDatabases.js'
import { catalogRepository } from './catalogRepository.js'
import { structureRepository } from './structureRepository.js'
import { dataRepository } from './dataRepository.js'
import {
  generateProjectName,
  sanitizeProjectName,
  validateProjectName
} from '../helpers/projectName.js'
import { createSpec, normalizeSpec } from '../helpers/spec.js'

function nowIso() {
  return new Date().toISOString()
}

/** Entrada del catálogo derivada de la especificación guardada. */
export function buildCatalogEntry(spec, existing = null) {
  const names = collectionDatabaseNames(spec.projectName)
  return {
    projectName: spec.projectName,
    displayName: spec.displayName,
    description: spec.description,
    createdBy: spec.createdBy,
    createdAt: existing?.createdAt || spec.createdAt,
    updatedAt: spec.updatedAt || existing?.updatedAt || nowIso(),
    folder: names.folder,
    databases: {
      structure: names.structure,
      data: names.data
    },
    permissions: spec.permissions,
    schemaVersion: spec.version,
    typeCount: spec.documentTypes.length,
    listCount: spec.lists.length
  }
}

/**
 * Crea una colección: genera/valida el `projectName` único, escribe la spec en
 * la base de estructura de su carpeta aislada y registra la entrada en el catálogo.
 */
export async function createCollection({
  displayName,
  projectName = '',
  description = '',
  createdBy,
  typeName,
  locale = 'es',
  now = nowIso()
}) {
  const visualName = String(displayName ?? '').trim()
  if (!visualName) throw new Error('display-name-required')
  if (!String(createdBy ?? '').trim()) throw new Error('creator-required')

  const entries = await catalogRepository.list()
  const existingNames = entries.map((entry) => entry.projectName)

  let finalName
  if (String(projectName ?? '').trim()) {
    const sanitized = sanitizeProjectName(projectName)
    const validation = validateProjectName(sanitized, { existing: existingNames })
    if (!validation.valid) throw new Error(`invalid-project-name:${validation.code}`)
    finalName = sanitized
  } else {
    finalName = generateProjectName(visualName, existingNames)
  }

  const spec = createSpec({
    projectName: finalName,
    displayName: visualName,
    description,
    createdBy,
    now,
    typeName,
    locale
  })

  const savedSpec = await structureRepository.save(finalName, spec)
  const entry = buildCatalogEntry(savedSpec)
  await catalogRepository.put(entry)
  return { entry, spec: savedSpec }
}

/** Carga una colección: entrada del catálogo + especificación guardada. */
export async function loadCollection(projectName) {
  if (!projectName) return { entry: null, spec: null }
  const [entry, spec] = await Promise.all([
    catalogRepository.get(projectName),
    structureRepository.load(projectName).catch(() => null)
  ])
  return { entry, spec }
}

/**
 * Guarda una colección con guardado explícito. Si cambió el `projectName`,
 * migra los documentos y la spec a la nueva carpeta aislada, actualiza el
 * catálogo y elimina la carpeta anterior.
 */
export async function saveCollection({ previousProjectName = null, spec, now = nowIso() }) {
  const normalized = normalizeSpec({ ...spec, updatedAt: now })
  if (!normalized.projectName) throw new Error('invalid-project-name:required')

  const validation = validateProjectName(normalized.projectName, {
    existing: (await catalogRepository.list())
      .map((entry) => entry.projectName)
      .filter((name) => name !== previousProjectName)
  })
  if (!validation.valid) throw new Error(`invalid-project-name:${validation.code}`)

  const renamed = Boolean(previousProjectName) && previousProjectName !== normalized.projectName
  let previousDocuments = []
  if (renamed) {
    previousDocuments = await dataRepository.listAll(previousProjectName).catch(() => [])
  }

  const savedSpec = await structureRepository.save(normalized.projectName, normalized)

  if (renamed && previousDocuments.length > 0) {
    await dataRepository.bulkAdd(normalized.projectName, previousDocuments)
  }

  const existingEntry = await catalogRepository.get(normalized.projectName)
  const entry = buildCatalogEntry(savedSpec, {
    createdAt: existingEntry?.createdAt || (renamed ? savedSpec.createdAt : null)
  })
  await catalogRepository.put(entry)

  if (renamed) {
    await catalogRepository.remove(previousProjectName)
    await deleteCollectionDatabases(previousProjectName)
  }

  return { entry, spec: savedSpec }
}

/** Elimina del catálogo y borra las dos bases aisladas de la colección. */
export async function removeCollection(projectName) {
  await catalogRepository.remove(projectName)
  await deleteCollectionDatabases(projectName)
}
