/**
 * Modelo de especificación de una colección ("base de datos de estructura").
 *
 * La spec es serializable y versionada (`version`). Cada tipo de documento
 * tiene atributos predefinidos obligatorios (id, nombre, fechas y creador) y
 * atributos customizables basados en los `FieldTypes` de `ui-data-core`.
 * Las listas consultables se guardan aparte y siempre existe una lista por
 * defecto por tipo que muestra todos sus documentos.
 *
 * `views` deja preparada la evolución incremental: hoy el ejecutor usa la
 * vista de detalle por defecto (`views.detail.mode = 'default'`) y `pages`
 * queda vacío para futuras páginas personalizadas.
 */

import { FieldTypes, clone } from '@zn-apps/ui-data-core'
import {
  PROJECT_NAME_PATTERN,
  isReservedProjectName,
  isValidProjectName
} from './projectName.js'
import { createPermissions, normalizePermissions } from './permissions.js'
import { normalizeFilters, normalizeSort, normalizeFilter } from './filters.js'
import {
  AttributeTypes,
  SUPPORTED_ATTRIBUTE_TYPES,
  ATTRIBUTE_TYPE_TO_FIELD_TYPE,
  getAttributeTypeConfig,
  isBuiltinAttributeType,
  attributeTypeToFieldType,
  normalizeAttributeConfig
} from './attributeTypes.js'

export const SPEC_VERSION = 1

export const DEFAULT_TYPE_ID = 'documentos'
export const DEFAULT_LIST_PREFIX = 'default-'

/** Tipos de campo de `ui-data-*` ofrecidos por el editor de Zhell. */
export const SUPPORTED_FIELD_TYPES = Object.freeze([
  FieldTypes.TEXT,
  FieldTypes.TEXTAREA,
  FieldTypes.EMAIL,
  FieldTypes.PHONE,
  FieldTypes.NUMBER,
  FieldTypes.DATE,
  FieldTypes.TIME,
  FieldTypes.DATETIME,
  FieldTypes.SELECT,
  FieldTypes.MULTI_SELECT,
  FieldTypes.LIST,
  FieldTypes.SWITCH,
  FieldTypes.CHECKBOX,
  FieldTypes.COLOR
])

export const OPTION_FIELD_TYPES = Object.freeze([
  FieldTypes.SELECT,
  FieldTypes.MULTI_SELECT
])

/** Tipos de atributo (nuevo sistema) ofrecidos por el editor de Zhell. */
export const SUPPORTED_ATTRIBUTE_TYPES_REEXPORT = SUPPORTED_ATTRIBUTE_TYPES
export { AttributeTypes, SUPPORTED_ATTRIBUTE_TYPES, ATTRIBUTE_TYPE_TO_FIELD_TYPE, attributeTypeToFieldType, getAttributeTypeConfig, normalizeAttributeConfig }

/** Tipos de atributo que requieren opciones. */
export const OPTION_ATTRIBUTE_TYPES = Object.freeze([
  'single-option',
  'multi-option'
])

/** Indica si un tipo es un tipo de atributo (nuevo sistema) o un FieldTypes legacy. */
export function isAttributeType(type) {
  return SUPPORTED_ATTRIBUTE_TYPES.includes(type)
}

/** Claves que no pueden usarse como atributo custom (ya existen como predefinidos). */
export const RESERVED_FIELD_KEYS = Object.freeze([
  'id',
  'name',
  'createdAt',
  'updatedAt',
  'createdBy',
  'data'
])

export const FIELD_KEY_PATTERN = /^[a-z][a-z0-9_]*$/

/** Identificador único para tipos, campos y listas. */
export function createId(prefix = 'id') {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
    }
  } catch {
    // Sin crypto disponible: cae al generador pseudoaleatorio.
  }
  const random = Math.random().toString(36).slice(2, 10)
  return `${prefix}-${Date.now().toString(36)}-${random}`
}

/** Normaliza la clave de un atributo custom a snake_case seguro. */
export function sanitizeFieldKey(input) {
  const raw = String(input ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_')

  if (!raw) return ''
  return /^[a-z]/.test(raw) ? raw : `c_${raw}`
}

export function defaultListId(typeId) {
  return `${DEFAULT_LIST_PREFIX}${typeId}`
}

export function isDefaultList(list) {
  return Boolean(list?.isDefault)
}

function pluralizeTypeName(name, locale) {
  if (!name) return ''
  if (String(locale).toLowerCase().startsWith('en')) {
    if (/s$/i.test(name)) return name
    if (/[^aeiou]y$/i.test(name)) return `${name.slice(0, -1)}ies`
    if (/(s|x|z|ch|sh)$/i.test(name)) return `${name}es`
    return `${name}s`
  }
  if (/s$/i.test(name)) return name
  if (/z$/i.test(name)) return `${name.slice(0, -1)}ces`
  if (/[aeiouáéíóú]$/i.test(name)) return `${name}s`
  return `${name}es`
}

/** Nombre de la lista incorporada (builtin) a partir del nombre del tipo. */
export function builtinListName(typeName, locale = 'es') {
  const raw = String(typeName ?? '').trim()
  if (!raw) return String(locale).toLowerCase().startsWith('en') ? 'All documents' : 'Todos los documentos'
  const plural = pluralizeTypeName(raw, locale)
  if (String(locale).toLowerCase().startsWith('en')) return `All ${plural}`
  const article = /as?$/i.test(plural) ? 'Todas las' : 'Todos los'
  return `${article} ${plural}`
}

/** Texto visible de una lista: las builtin siguen siempre al tipo de documento. */
export function listDisplayName(list, type, locale = 'es') {
  if (list?.isDefault) return builtinListName(type?.name, locale)
  return String(list?.name ?? '')
}

export function normalizeOptions(options) {
  if (!Array.isArray(options)) return []
  const seen = new Set()
  const result = []
  for (const option of options) {
    const value = String(typeof option === 'object' ? option?.value : option ?? '').trim()
    if (!value || seen.has(value)) continue
    seen.add(value)
    const label = String(typeof option === 'object' ? option?.label ?? value : value).trim() || value
    result.push({ value, label })
  }
  return result
}

export function createField({ key, label = '', type = FieldTypes.TEXT, required = false, defaultValue = '', options = [] } = {}) {
  return normalizeField({
    key: key ?? '',
    label,
    type,
    required,
    defaultValue,
    options
  })
}

export function normalizeField(field) {
  let type = field?.type
  if (SUPPORTED_ATTRIBUTE_TYPES.includes(type)) {
    // keep attribute type
  } else if (SUPPORTED_FIELD_TYPES.includes(type)) {
    // legacy field type, keep
  } else {
    type = FieldTypes.TEXT
  }
  const key = sanitizeFieldKey(field?.key)
  const hasOptions = OPTION_ATTRIBUTE_TYPES.includes(type) || OPTION_FIELD_TYPES.includes(type)
  const normalized = {
    key,
    label: String(field?.label ?? '').trim(),
    type,
    required: Boolean(field?.required),
    defaultValue: normalizeDefaultValue(field?.defaultValue, type),
    options: hasOptions ? normalizeOptions(field?.options) : []
  }
  // Preserve config if present
  if (field?.config && typeof field.config === 'object') {
    normalized.config = field.config
  }
  return normalized
}

function normalizeDefaultValue(value, type) {
  if (value === null || value === undefined) return ''
  if (type === 'switch' || type === 'checkbox' || type === FieldTypes.SWITCH || type === FieldTypes.CHECKBOX) return Boolean(value)
  if (type === 'number' || type === FieldTypes.NUMBER) {
    if (value === '') return ''
    const number = Number(value)
    return Number.isFinite(number) ? number : ''
  }
  if (type === 'multi-option' || type === FieldTypes.MULTI_SELECT) {
    if (Array.isArray(value)) return value.map((item) => String(item))
    return []
  }
  if (type === 'currency') {
    if (value && typeof value === 'object') return value
    return ''
  }
  if (Array.isArray(value)) return value.map((item) => String(item))
  if (typeof value === 'boolean') return value
  return String(value)
}

export function createType({ id = null, name = '', description = '', fields = [] } = {}) {
  return normalizeType({
    id: id ?? createId('type'),
    name,
    description,
    fields
  })
}

export function normalizeType(type) {
  const fields = []
  const seenKeys = new Set()
  for (const rawField of Array.isArray(type?.fields) ? type.fields : []) {
    const field = normalizeField(rawField)
    if (!field.key || RESERVED_FIELD_KEYS.includes(field.key) || seenKeys.has(field.key)) continue
    seenKeys.add(field.key)
    fields.push(field)
  }

  return {
    id: String(type?.id ?? '').trim() || createId('type'),
    name: String(type?.name ?? '').trim(),
    description: String(type?.description ?? '').trim(),
    fields
  }
}

export function createList({ id = null, typeId, name = '', filters = [], sort = null, isDefault = false } = {}) {
  return normalizeList({
    id: id ?? createId('list'),
    typeId,
    name,
    filters,
    sort,
    isDefault
  })
}

export function normalizeList(list) {
  const id = String(list?.id ?? '').trim()
  const isDefault = Boolean(list?.isDefault) || id.startsWith(DEFAULT_LIST_PREFIX)
  return {
    id: id || createId('list'),
    typeId: String(list?.typeId ?? '').trim(),
    name: String(list?.name ?? '').trim(),
    filters: isDefault ? [] : normalizeFilters(list?.filters),
    sort: normalizeSort(list?.sort),
    isDefault
  }
}

export function createDefaultList(type, locale = 'es') {
  return {
    id: defaultListId(type.id),
    typeId: type.id,
    name: builtinListName(type.name, locale),
    filters: [],
    sort: { field: 'createdAt', direction: 'desc' },
    isDefault: true
  }
}

export function normalizeViews(views) {
  const pages = Array.isArray(views?.pages) ? clone(views.pages) : []
  const detail = views?.detail && typeof views.detail === 'object'
    ? { ...clone(views.detail), mode: String(views.detail.mode ?? 'default') || 'default' }
    : { mode: 'default' }
  return { pages, detail }
}

/**
 * Normaliza una spec completa: tipos, campos, listas (con la lista por defecto
 * garantizada para cada tipo), permisos y vistas. No valida reglas de negocio
 * (para eso está `validateSpec`).
 */
export function normalizeSpec(raw, { locale = 'es' } = {}) {
  const documentTypes = []
  const seenTypeIds = new Set()
  for (const rawType of Array.isArray(raw?.documentTypes) ? raw.documentTypes : []) {
    const type = normalizeType(rawType)
    if (seenTypeIds.has(type.id)) continue
    seenTypeIds.add(type.id)
    documentTypes.push(type)
  }

  const typeIds = new Set(documentTypes.map((type) => type.id))
  const lists = []
  const seenListIds = new Set()
  for (const rawList of Array.isArray(raw?.lists) ? raw.lists : []) {
    const list = normalizeList(rawList)
    if (!typeIds.has(list.typeId) || seenListIds.has(list.id)) continue
    seenListIds.add(list.id)
    lists.push(list)
  }

  // Garantiza exactamente una lista por defecto por tipo y que sea la primera
  // del arreglo (el ejecutor la muestra primero).
  const orderedLists = []
  for (const type of documentTypes) {
    const defaultId = defaultListId(type.id)
    let defaultList = lists.find((list) => list.typeId === type.id && (list.isDefault || list.id === defaultId))
    if (!defaultList) {
      defaultList = createDefaultList(type, locale)
    } else {
      defaultList = {
        ...defaultList,
        id: defaultId,
        isDefault: true,
        name: String(defaultList.name ?? '').trim() || builtinListName(type.name, locale),
        filters: []
      }
    }
    orderedLists.push(defaultList)

    const typeLists = lists
      .filter((list) => list.typeId === type.id && list.id !== defaultList.id)
      .map((list) => ({ ...list, isDefault: false }))
    orderedLists.push(...typeLists)
  }

  const projectName = String(raw?.projectName ?? '').trim()

  return {
    version: SPEC_VERSION,
    id: projectName,
    projectName,
    displayName: String(raw?.displayName ?? '').trim(),
    description: String(raw?.description ?? '').trim(),
    createdBy: String(raw?.createdBy ?? '').trim(),
    createdAt: String(raw?.createdAt ?? ''),
    updatedAt: String(raw?.updatedAt ?? ''),
    documentTypes,
    lists: orderedLists,
    permissions: normalizePermissions(raw?.permissions),
    views: normalizeViews(raw?.views)
  }
}

export function createSpec({
  projectName,
  displayName,
  description = '',
  createdBy,
  now = new Date().toISOString(),
  typeName = 'Documentos',
  locale = 'es',
  includeInitialType = true
}) {
  const documentTypes = []
  const lists = []

  if (includeInitialType) {
    const type = createType({ id: DEFAULT_TYPE_ID, name: typeName })
    documentTypes.push(type)
    lists.push(createDefaultList(type, locale))
  }

  return normalizeSpec({
    version: SPEC_VERSION,
    projectName,
    displayName,
    description,
    createdBy,
    createdAt: now,
    updatedAt: now,
    documentTypes,
    lists,
    permissions: createPermissions(),
    views: { pages: [], detail: { mode: 'default' } }
  })
}

/** Campos disponibles para construir filtros de una lista de un tipo. */
export function filterableFields(type) {
  const predefined = [
    { key: 'name', type: FieldTypes.TEXT },
    { key: 'createdAt', type: FieldTypes.DATETIME },
    { key: 'updatedAt', type: FieldTypes.DATETIME },
    { key: 'createdBy', type: FieldTypes.TEXT },
    { key: 'id', type: FieldTypes.NUMBER }
  ]
  const custom = Array.isArray(type?.fields)
    ? type.fields.map((field) => ({ key: field.key, type: field.type }))
    : []
  return [...predefined, ...custom]
}

/**
 * Valida la spec antes de guardar. Devuelve un mapa de errores con códigos i18n
 * (`required` | `format` | `reserved` | `taken` | `duplicate` | `invalid`).
 * Las llaves son rutas estables: `projectName`, `displayName`,
 * `type:<id>:name`, `field:<typeId>:<key>:key`, `list:<id>:name`, etc.
 */
export function validateSpec(spec, { existingNames = [], originalProjectName = null } = {}) {
  const errors = {}
  if (!spec) return { displayName: 'required' }

  const projectName = String(spec.projectName ?? '')
  if (!projectName) errors.projectName = 'required'
  else if (!isValidProjectName(projectName) || !PROJECT_NAME_PATTERN.test(projectName)) errors.projectName = 'format'
  else if (isReservedProjectName(projectName)) errors.projectName = 'reserved'
  else if (projectName !== originalProjectName && existingNames.includes(projectName)) errors.projectName = 'taken'

  if (!String(spec.displayName ?? '').trim()) errors.displayName = 'required'

  const typeIds = new Set()
  for (const type of spec.documentTypes ?? []) {
    if (typeIds.has(type.id)) errors[`type:${type.id}:id`] = 'duplicate'
    typeIds.add(type.id)
    if (!String(type.name ?? '').trim()) errors[`type:${type.id}:name`] = 'required'

    const keys = new Set()
    for (const field of type.fields ?? []) {
      const base = `field:${type.id}:${field.key}`
      if (!field.key) errors[`${base}:key`] = 'required'
      else if (!FIELD_KEY_PATTERN.test(field.key)) errors[`${base}:key`] = 'format'
      else if (RESERVED_FIELD_KEYS.includes(field.key)) errors[`${base}:key`] = 'reserved'
      else if (keys.has(field.key)) errors[`${base}:key`] = 'duplicate'
      if (field.key) keys.add(field.key)
      if (!String(field.label ?? '').trim()) errors[`${base}:label`] = 'required'
      const isOptionType = OPTION_FIELD_TYPES.includes(field.type) || OPTION_ATTRIBUTE_TYPES.includes(field.type)
      if (isOptionType && (!Array.isArray(field.options) || field.options.length === 0)) {
        errors[`${base}:options`] = 'required'
      }
    }
  }

  const listIds = new Set()
  const defaultsSeen = new Set()
  for (const list of spec.lists ?? []) {
    if (listIds.has(list.id)) errors[`list:${list.id}:id`] = 'duplicate'
    listIds.add(list.id)
    if (!String(list.name ?? '').trim()) errors[`list:${list.id}:name`] = 'required'
    if (!typeIds.has(list.typeId)) errors[`list:${list.id}:typeId`] = 'invalid'
    if (list.isDefault) {
      if (defaultsSeen.has(list.typeId)) errors[`list:${list.id}:id`] = 'duplicate'
      defaultsSeen.add(list.typeId)
    }
  }
  for (const typeId of typeIds) {
    if (!defaultsSeen.has(typeId)) errors[`type:${typeId}:defaultList`] = 'missing'
  }

  return errors
}

/** Normaliza una opción escrita como línea `valor|Etiqueta` (para el editor). */
export function parseOptionsText(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [rawValue, ...rest] = line.split('|')
      const value = rawValue.trim()
      const label = rest.join('|').trim() || value
      return { value, label }
    })
    .filter((option) => option.value !== '')
}

export function formatOptionsText(options) {
  return normalizeOptions(options)
    .map((option) => (option.label && option.label !== option.value ? `${option.value}|${option.label}` : option.value))
    .join('\n')
}

/** Normaliza filtros y orden (reexportados para el editor). */
export { normalizeFilter, normalizeFilters, normalizeSort }
