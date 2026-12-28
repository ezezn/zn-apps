/**
 * Tipos de atributo de documentos (desacoplados de la implementación de campos
 * de `ui-data-*`). Cada tipo tiene una configuración por defecto (comportamiento,
 * visualización y validación) cargada desde `src/config/attribute-types.json`, que
 * puede sobrescribirse por atributo en listas, vistas y editores.
 */

import attributeTypesConfig from '../config/attribute-types.json'
import { FieldTypes } from '@zn-apps/ui-data-core'

export const ATTRIBUTE_TYPE_CONFIG = Object.freeze(attributeTypesConfig)

/** Identificadores de los tipos de atributo soportados. */
export const AttributeTypes = Object.freeze(
  Object.fromEntries(
    Object.keys(attributeTypesConfig.types).map((key) => [
      key.toUpperCase().replace(/[^A-Z0-9]+/g, '_'),
      key
    ])
  )
)

/** Lista ordenada de los tipos de atributo disponibles. */
export const SUPPORTED_ATTRIBUTE_TYPES = Object.freeze(
  Object.keys(attributeTypesConfig.types)
)

/** Mapeo de tipo de atributo -> tipo de campo de `ui-data-core`. */
export const ATTRIBUTE_TYPE_TO_FIELD_TYPE = Object.freeze(
  Object.fromEntries(
    Object.entries(attributeTypesConfig.types).map(([key, config]) => [
      key,
      config.fieldType
    ])
  )
)

/** Devuelve la configuración por defecto de un tipo de atributo. */
export function getAttributeTypeConfig(type) {
  const config = attributeTypesConfig.types?.[type]
  return config ? JSON.parse(JSON.stringify(config)) : null
}

/** Indica si un tipo de atributo es builtin (no modificable). */
export function isBuiltinAttributeType(type) {
  return Boolean(attributeTypesConfig.types?.[type]?.builtin)
}

/** Devuelve el FieldTypes de ui-data-core correspondiente a un tipo de atributo. */
export function attributeTypeToFieldType(type) {
  const config = attributeTypesConfig.types?.[type]
  const fieldType = config?.fieldType
  // Map string field types to FieldTypes constants
  const mapping = {
    text: FieldTypes.TEXT,
    textarea: FieldTypes.TEXTAREA,
    email: FieldTypes.EMAIL,
    number: FieldTypes.NUMBER,
    date: FieldTypes.DATE,
    datetime: FieldTypes.DATETIME,
    select: FieldTypes.SELECT,
    'multi-select': FieldTypes.MULTI_SELECT,
    currency: FieldTypes.CURRENCY,
    richtext: FieldTypes.RICHTEXT,
    color: FieldTypes.COLOR,
    phone: FieldTypes.PHONE
  }
  return mapping[fieldType] ?? FieldTypes.TEXT
}

/** Normaliza la configuración de un atributo mezclando defaults del tipo. */
export function normalizeAttributeConfig(type, config = {}) {
  const base = getAttributeTypeConfig(type)
  if (!base) return { type, ...config }
  // Deep merge defaults with overrides
  const merged = JSON.parse(JSON.stringify(base))
  for (const [key, value] of Object.entries(config || {})) {
    if (value !== undefined && value !== null) {
      if (typeof value === 'object' && !Array.isArray(value) && typeof merged[key] === 'object' && !Array.isArray(merged[key])) {
        merged[key] = { ...merged[key], ...value }
      } else {
        merged[key] = value
      }
    }
  }
  merged.type = type
  return merged
}

/** Convierte un atributo de documento en un campo de esquema ui-data-core. */
function presentNumber(value) {
  return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value))
}

export function attributeToSchemaField(attribute) {
  const type = attribute?.type
  const config = normalizeAttributeConfig(type, attribute?.config)
  let fieldType = attributeTypeToFieldType(type)
  if (type === 'date' && config?.behavior?.format === 'datetime') {
    fieldType = FieldTypes.DATETIME
  }
  const schemaField = {
    path: attribute?.path ?? `data.${attribute?.key}`,
    type: fieldType,
    label: attribute?.label ?? '',
    required: Boolean(
      attribute?.required ||
      config?.validation?.required ||
      config?.behavior?.required
    )
  }

  // Options for option types (inline; configured lists are resolved by the executor)
  if (type === 'single-option' || type === 'multi-option') {
    schemaField.options = (attribute?.options ?? config?.options ?? []).map((option) => ({
      value: option.value,
      label: option.label
    }))
  }

  // Visualization: span shared by every attribute type.
  if (presentNumber(config?.visualization?.span)) {
    schemaField.span = Number(config.visualization.span)
  }

  // Text behavior and validation.
  if (type === 'single-line-text' || type === 'multi-line-text') {
    if (presentNumber(config?.behavior?.maxLength)) {
      schemaField.maxlength = Number(config.behavior.maxLength)
    }
    if (typeof config?.validation?.pattern === 'string' && config.validation.pattern.trim() !== '') {
      schemaField.pattern = config.validation.pattern
    }
  }

  // Multi-line text
  if (type === 'multi-line-text') {
    schemaField.rows = config?.visualization?.rows ?? 3
    if (config?.behavior?.richText || config?.visualization?.richText) {
      schemaField.type = FieldTypes.RICHTEXT
    }
  }

  // Default value
  const defaultValue = attribute?.defaultValue ?? config?.default
  if (defaultValue !== '' && defaultValue !== undefined && defaultValue !== null) {
    if (type === 'multi-option') {
      schemaField.default = Array.isArray(defaultValue) ? defaultValue : []
    } else {
      schemaField.default = defaultValue
    }
  }

  // Option source from a configured list (label/value field names)
  if ((type === 'single-option' || type === 'multi-option') && config?.behavior?.source === 'list') {
    schemaField.source = 'list'
    if (config.behavior.listId) schemaField.listId = config.behavior.listId
    if (config.behavior.labelField) schemaField.labelField = config.behavior.labelField
    if (config.behavior.valueField) schemaField.valueField = config.behavior.valueField
  }

  // Document picker restrictions
  if (type === 'document-picker') {
    const documentTypes = config?.behavior?.documentTypes
    if (Array.isArray(documentTypes) && documentTypes.length > 0) {
      schemaField.documentTypes = [...documentTypes]
    }
    if (config?.behavior?.listId) schemaField.listId = config.behavior.listId
    if (config?.visualization?.widget) schemaField.widget = config.visualization.widget
  }

  // Date configuration
  if (type === 'date') {
    if (config?.behavior?.format) schemaField.dateFormat = config.behavior.format
    if (config?.visualization?.display) schemaField.display = config.visualization.display
    if (config?.visualization?.formatString) schemaField.formatString = config.visualization.formatString
    if (config?.behavior?.storeTimezone === false) schemaField.storeTimezone = false
  }

  // Currency configuration
  if (type === 'currency') {
    if (Number.isInteger(config?.behavior?.decimals)) schemaField.decimals = config.behavior.decimals
    schemaField.showSymbol = config?.visualization?.showSymbol !== false
    schemaField.showCode = config?.visualization?.showCode === true
  }

  // Number configuration
  if (type === 'number') {
    const integer = config?.behavior?.integer === true
    const negative = config?.behavior?.negative !== false
    if (integer) {
      schemaField.integer = true
      schemaField.step = 1
    }
    if (!negative) {
      schemaField.negative = false
      schemaField.min = presentNumber(config?.behavior?.min) ? Math.max(0, Number(config.behavior.min)) : 0
    } else if (presentNumber(config?.behavior?.min)) {
      schemaField.min = Number(config.behavior.min)
    }
    if (presentNumber(config?.behavior?.max)) schemaField.max = Number(config.behavior.max)
  }

  // Color configuration
  if (type === 'color') {
    schemaField.allowHexText = config?.visualization?.allowHexText !== false
    if (config?.visualization?.widget) schemaField.widget = config.visualization.widget
  }

  // Validation flags
  if (type === 'email') schemaField.validateEmail = config?.validation?.email !== false
  if (type === 'url') schemaField.validateUrl = config?.validation?.url !== false
  if (type === 'phone') schemaField.validatePhone = config?.validation?.phone !== false
  if (type === 'color') schemaField.validateHex = config?.validation?.hex !== false

  return schemaField
}
