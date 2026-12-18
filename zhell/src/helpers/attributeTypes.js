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
    currency: FieldTypes.TEXT,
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
export function attributeToSchemaField(attribute) {
  const type = attribute?.type
  const config = normalizeAttributeConfig(type, attribute?.config)
  const fieldType = attributeTypeToFieldType(type)
  const schemaField = {
    path: attribute?.path ?? `data.${attribute?.key}`,
    type: fieldType,
    label: attribute?.label ?? '',
    required: Boolean(config?.validation?.required ?? config?.behavior?.required ?? attribute?.required)
  }

  // Options for option types
  if (type === 'single-option' || type === 'multi-option') {
    schemaField.options = (attribute?.options ?? config?.options ?? []).map((option) => ({
      value: option.value,
      label: option.label
    }))
  }

  // Multi-line text
  if (type === 'multi-line-text') {
    schemaField.rows = config?.visualization?.rows ?? 3
    schemaField.span = config?.visualization?.span ?? 2
    if (config?.behavior?.richText) {
      schemaField.type = FieldTypes.RICHTEXT
    }
  }

  // Single line text
  if (type === 'single-line-text') {
    schemaField.maxlength = config?.behavior?.maxLength ?? 200
  }

  // Currency
  if (type === 'currency') {
    schemaField.currency = true
  }

  // Default value
  const defaultValue = attribute?.defaultValue ?? config?.default
  if (defaultValue !== '' && defaultValue !== undefined && defaultValue !== null) {
    if (type === 'multi-option') {
      schemaField.default = Array.isArray(defaultValue) ? defaultValue : []
    } else if (type === 'currency') {
      schemaField.default = defaultValue
    } else {
      schemaField.default = defaultValue
    }
  }

  // Span
  if (config?.visualization?.span && !schemaField.span) {
    schemaField.span = config.visualization.span
  }

  return schemaField
}
