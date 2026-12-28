import { FieldTypes } from '@zn-apps/ui-data-core'
import { SUPPORTED_ATTRIBUTE_TYPES } from './attributeTypes.js'

/**
 * Familias de tipo de campo. Zhell acepta dos vocabularios: los tipos de
 * atributo (`single-option`, `currency`…) y los `FieldTypes` legacy de
 * `ui-data-core` (`select`, `switch`…). Ambas comparten comportamiento, así que
 * este módulo es el único lugar que enumera las claves de cada familia; el
 * resto del código pregunta por la familia, no por la clave.
 */

const BOOLEAN_TYPES = Object.freeze(['switch', 'checkbox'])
const NUMERIC_TYPES = Object.freeze(['number'])
const MULTI_VALUE_TYPES = Object.freeze(['multi-select', 'multi-option', 'list'])
const OPTION_TYPES = Object.freeze(['select', 'multi-select', 'single-option', 'multi-option'])
const CURRENCY_TYPES = Object.freeze(['currency'])
const COLOR_TYPES = Object.freeze(['color'])

/** `FieldTypes` legacy que el editor todavía acepta al normalizar. */
export const LEGACY_FIELD_TYPES = Object.freeze([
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

/** Indica si el tipo es un tipo de atributo (vocabulario nuevo). */
export function isAttributeField(type) {
  return SUPPORTED_ATTRIBUTE_TYPES.includes(type)
}

/** Deja un tipo de campo en un valor admitido; si no lo es, usa texto. */
export function normalizeFieldType(type) {
  if (isAttributeField(type) || LEGACY_FIELD_TYPES.includes(type)) return type
  return FieldTypes.TEXT
}

export function isBooleanField(type) {
  return BOOLEAN_TYPES.includes(type)
}

export function isNumericField(type) {
  return NUMERIC_TYPES.includes(type)
}

/** Tipos cuyo valor es una lista de valores. */
export function isMultiValueField(type) {
  return MULTI_VALUE_TYPES.includes(type)
}

/** Tipos que muestran un selector de opciones. */
export function isOptionField(type) {
  return OPTION_TYPES.includes(type)
}

export function isCurrencyField(type) {
  return CURRENCY_TYPES.includes(type)
}

export function isColorField(type) {
  return COLOR_TYPES.includes(type)
}
