/**
 * Motor de listas: aplica los filtros y el orden declarados en la
 * especificación de una lista sobre los documentos de un tipo.
 */

export const FILTER_OPERATORS = Object.freeze({
  EQ: 'eq',
  NEQ: 'neq',
  CONTAINS: 'contains',
  GT: 'gt',
  GTE: 'gte',
  LT: 'lt',
  LTE: 'lte',
  EMPTY: 'empty',
  NOT_EMPTY: 'not_empty'
})

export const FILTER_OPERATOR_LIST = Object.freeze(Object.values(FILTER_OPERATORS))

/** Operadores que no requieren valor de comparación. */
export const VALUELESS_OPERATORS = Object.freeze([
  FILTER_OPERATORS.EMPTY,
  FILTER_OPERATORS.NOT_EMPTY
])

export const SORT_DIRECTIONS = Object.freeze(['asc', 'desc'])

/** Campos predefinidos disponibles en toda lista, además de los custom. */
export const PREDEFINED_FIELDS = Object.freeze([
  { key: 'name', type: 'text' },
  { key: 'createdAt', type: 'datetime' },
  { key: 'updatedAt', type: 'datetime' },
  { key: 'createdBy', type: 'text' },
  { key: 'id', type: 'number' }
])

export const PREDEFINED_FIELD_KEYS = Object.freeze(PREDEFINED_FIELDS.map((field) => field.key))

export function normalizeFilter(filter) {
  const operator = FILTER_OPERATOR_LIST.includes(filter?.operator)
    ? filter.operator
    : FILTER_OPERATORS.EQ
  return {
    field: String(filter?.field ?? '').trim(),
    operator,
    value: VALUELESS_OPERATORS.includes(operator) ? '' : String(filter?.value ?? '')
  }
}

export function normalizeFilters(filters) {
  if (!Array.isArray(filters)) return []
  return filters
    .filter((filter) => filter && String(filter.field ?? '').trim())
    .map(normalizeFilter)
}

export function normalizeSort(sort) {
  return {
    field: String(sort?.field ?? 'createdAt').trim() || 'createdAt',
    direction: SORT_DIRECTIONS.includes(sort?.direction) ? sort.direction : 'desc'
  }
}

/** Valor de un campo (predefinido o custom) para un documento. */
export function documentFieldValue(document, fieldKey) {
  if (!document || !fieldKey) return undefined
  if (PREDEFINED_FIELD_KEYS.includes(fieldKey)) return document[fieldKey]
  return document.data?.[fieldKey]
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function isEmptyValue(value) {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

function compareScalar(left, right, fieldType) {
  if (fieldType === 'number' || (typeof left === 'number' && typeof right === 'number')) {
    const a = Number(left)
    const b = Number(right)
    if (Number.isNaN(a) || Number.isNaN(b)) return String(left).localeCompare(String(right))
    return a === b ? 0 : a < b ? -1 : 1
  }
  if (typeof left === 'boolean' || typeof right === 'boolean') {
    const a = left === true || left === 'true' ? 1 : 0
    const b = right === true || right === 'true' ? 1 : 0
    return a === b ? 0 : a < b ? -1 : 1
  }
  return normalizeText(left).localeCompare(normalizeText(right), 'es', { numeric: true })
}

function equalsValue(documentValue, filterValue, fieldType) {
  if (Array.isArray(documentValue)) {
    return documentValue.some((item) => equalsValue(item, filterValue, fieldType))
  }
  if (fieldType === 'number') return Number(documentValue) === Number(filterValue)
  if (fieldType === 'switch' || fieldType === 'checkbox' || typeof documentValue === 'boolean') {
    const expected = String(filterValue).toLowerCase() === 'true'
    return Boolean(documentValue) === expected
  }
  return normalizeText(documentValue) === normalizeText(filterValue)
}

export function matchesFilter(document, filter, fieldType = 'text') {
  const normalized = normalizeFilter(filter)
  if (!normalized.field) return true
  const value = documentFieldValue(document, normalized.field)

  switch (normalized.operator) {
    case FILTER_OPERATORS.EMPTY:
      return isEmptyValue(value)
    case FILTER_OPERATORS.NOT_EMPTY:
      return !isEmptyValue(value)
    case FILTER_OPERATORS.EQ:
      return equalsValue(value, normalized.value, fieldType)
    case FILTER_OPERATORS.NEQ:
      return !equalsValue(value, normalized.value, fieldType)
    case FILTER_OPERATORS.CONTAINS: {
      const needle = normalizeText(normalized.value)
      if (Array.isArray(value)) return value.some((item) => normalizeText(item).includes(needle))
      return normalizeText(value).includes(needle)
    }
    case FILTER_OPERATORS.GT:
      return !isEmptyValue(value) && compareScalar(value, normalized.value, fieldType) > 0
    case FILTER_OPERATORS.GTE:
      return !isEmptyValue(value) && compareScalar(value, normalized.value, fieldType) >= 0
    case FILTER_OPERATORS.LT:
      return !isEmptyValue(value) && compareScalar(value, normalized.value, fieldType) < 0
    case FILTER_OPERATORS.LTE:
      return !isEmptyValue(value) && compareScalar(value, normalized.value, fieldType) <= 0
    default:
      return true
  }
}

function fieldTypeOf(fieldKey, type) {
  const fields = Array.isArray(type?.fields) ? type.fields : []
  if (PREDEFINED_FIELD_KEYS.includes(fieldKey)) {
    return PREDEFINED_FIELDS.find((field) => field.key === fieldKey)?.type ?? 'text'
  }
  return fields.find((field) => field.key === fieldKey)?.type ?? 'text'
}

/** Filtra los documentos según la lista de filtros. */
export function filterDocuments(documents, filters, type) {
  const active = normalizeFilters(filters)
  if (active.length === 0) return [...documents]
  return documents.filter((document) =>
    active.every((filter) =>
      matchesFilter(document, filter, fieldTypeOf(filter.field, type))
    )
  )
}

/** Ordena los documentos (valores vacíos siempre al final). */
export function sortDocuments(documents, sort, type) {
  const { field, direction } = normalizeSort(sort)
  const fieldType = fieldTypeOf(field, type)
  const factor = direction === 'asc' ? 1 : -1

  return [...documents].sort((left, right) => {
    const a = documentFieldValue(left, field)
    const b = documentFieldValue(right, field)
    const aEmpty = isEmptyValue(a)
    const bEmpty = isEmptyValue(b)
    if (aEmpty && bEmpty) return 0
    if (aEmpty) return 1
    if (bEmpty) return -1
    return compareScalar(a, b, fieldType) * factor
  })
}

/** Aplica la especificación de una lista a los documentos de su tipo. */
export function applyList(documents, list, type) {
  const filtered = filterDocuments(documents, list?.filters ?? [], type)
  return sortDocuments(filtered, list?.sort, type)
}
