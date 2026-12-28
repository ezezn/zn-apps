import { FieldTypes } from '@zn-apps/ui-data-core'

/**
 * Atributos predefinidos obligatorios de todo documento, en el orden en que se
 * muestran en el editor. Es la única fuente de verdad: los filtros y el
 * editor de listas derivan de aquí sus campos.
 */
export const PREDEFINED_ATTRIBUTES = Object.freeze([
  { key: 'id', type: FieldTypes.NUMBER },
  { key: 'name', type: FieldTypes.TEXT },
  { key: 'createdAt', type: FieldTypes.DATETIME },
  { key: 'updatedAt', type: FieldTypes.DATETIME },
  { key: 'createdBy', type: FieldTypes.TEXT }
])

export const PREDEFINED_ATTRIBUTE_KEYS = Object.freeze(
  PREDEFINED_ATTRIBUTES.map((attribute) => attribute.key)
)

/** Tipo de campo en texto (`ui-data-*` sólo recibe detalle, no estas claves). */
const TEXT_TYPES = Object.freeze({
  [FieldTypes.NUMBER]: 'number',
  [FieldTypes.TEXT]: 'text',
  [FieldTypes.DATETIME]: 'datetime'
})

export function predefinedFieldType(key) {
  const attribute = PREDEFINED_ATTRIBUTES.find((item) => item.key === key)
  return TEXT_TYPES[attribute?.type] ?? 'text'
}

/**
 * Campos filtrables predefinidos, con `id` al final para que el selector de
 * filtros muestre primero los campos que el usuario suele filtrar.
 */
export const PREDEFINED_FIELDS = Object.freeze(
  ['name', 'createdAt', 'updatedAt', 'createdBy', 'id'].map((key) => ({
    key,
    type: predefinedFieldType(key)
  }))
)

export const PREDEFINED_FIELD_KEYS = Object.freeze(
  PREDEFINED_FIELDS.map((field) => field.key)
)
