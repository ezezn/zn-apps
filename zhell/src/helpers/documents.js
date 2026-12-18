/**
 * Documentos: atributos predefinidos obligatorios + datos customizables bajo
 * `data`. Los constructores de esquema alimentan `ZnDataForm` / `ZnDataView`
 * de las librerías `ui-data-*` usando el mismo contrato de `ui-data-core`.
 */

import { FieldTypes, formatFieldValue } from '@zn-apps/ui-data-core'
import { PREDEFINED_FIELDS, VALUELESS_OPERATORS } from './filters.js'
import {
  attributeTypeToFieldType,
  normalizeAttributeConfig,
  attributeToSchemaField,
  isBuiltinAttributeType,
  SUPPORTED_ATTRIBUTE_TYPES
} from './attributeTypes.js'
import { OPTION_FIELD_TYPES } from './spec.js'

/** Atributos predefinidos obligatorios en todo documento. */
export const PREDEFINED_ATTRIBUTES = Object.freeze([
  { key: 'id', type: FieldTypes.NUMBER },
  { key: 'name', type: FieldTypes.TEXT },
  { key: 'createdAt', type: FieldTypes.DATETIME },
  { key: 'updatedAt', type: FieldTypes.DATETIME },
  { key: 'createdBy', type: FieldTypes.TEXT }
])

export function nowIso() {
  return new Date().toISOString()
}

/** Convierte un atributo custom de la spec en un campo de esquema `ui-data-*`. */
export function customFieldToSchemaField(field) {
  // Nuevo sistema de tipos de atributo
  if (SUPPORTED_ATTRIBUTE_TYPES.includes(field?.type)) {
    const schemaField = attributeToSchemaField({
      key: field.key,
      label: field.label,
      type: field.type,
      required: field.required,
      defaultValue: field.defaultValue,
      options: field.options,
      config: field.config
    })
    schemaField.path = `data.${field.key}`
    return schemaField
  }

  // Legacy: tipos FieldTypes de ui-data-core
  const type = field.type
  const schemaField = {
    path: `data.${field.key}`,
    type,
    label: field.label,
    required: Boolean(field.required)
  }

  if (OPTION_FIELD_TYPES.includes(type)) {
    schemaField.options = (field.options ?? []).map((option) => ({
      value: option.value,
      label: option.label
    }))
  }
  if (type === FieldTypes.TEXTAREA) {
    schemaField.rows = 3
    schemaField.span = 2
  }
  if (type === FieldTypes.LIST) {
    schemaField.span = 2
  }
  if (type === FieldTypes.SWITCH || type === FieldTypes.CHECKBOX) {
    if (field.defaultValue === true) schemaField.default = true
  } else if (field.defaultValue !== '' && field.defaultValue !== undefined && field.defaultValue !== null) {
    schemaField.default = field.defaultValue
  }
  return schemaField
}

/** Esquema de formulario (crear/editar documento) para `ZnDataForm`. */
export function buildDocumentFormSchema({ type, t, errors = {} }) {
  const customFields = (type?.fields ?? []).map((field) => {
    const schemaField = customFieldToSchemaField(field)
    if (errors[schemaField.path]) schemaField.error = errors[schemaField.path]
    return schemaField
  })

  return {
    variant: 'outlined',
    sections: [
      {
        layout: 2,
        fields: [
          {
            path: 'name',
            type: FieldTypes.TEXT,
            label: t('executor.fields.name'),
            required: true,
            span: 2,
            maxlength: 200,
            error: errors.name
          },
          ...customFields
        ]
      }
    ]
  }
}

/** Esquema de vista (detalle de documento) para `ZnDataView`. */
export function buildDocumentViewSchema({ type, t }) {
  const customFields = (type?.fields ?? []).map((field) => customFieldToSchemaField(field))
  return {
    sections: [
      {
        title: t('executor.detail.predefinedSection'),
        layout: 2,
        fields: [
          { path: 'id', type: FieldTypes.NUMBER, label: t('executor.fields.id') },
          { path: 'name', type: FieldTypes.TEXT, label: t('executor.fields.name') },
          { path: 'createdAt', type: FieldTypes.TEXT, label: t('executor.fields.createdAt') },
          { path: 'updatedAt', type: FieldTypes.TEXT, label: t('executor.fields.updatedAt') },
          { path: 'createdBy', type: FieldTypes.TEXT, label: t('executor.fields.createdBy') }
        ]
      },
      ...(customFields.length > 0
        ? [{
            title: t('executor.detail.customSection'),
            layout: 2,
            fields: customFields
          }]
        : [])
    ]
  }
}

/** Borrador para el formulario a partir de un documento o de ceros. */
export function createDocumentDraft({ type, document = null } = {}) {
  const data = {}
  for (const field of type?.fields ?? []) {
    if (document?.data && Object.prototype.hasOwnProperty.call(document.data, field.key)) {
      data[field.key] = document.data[field.key]
    } else if (field.defaultValue !== '' && field.defaultValue !== undefined && field.defaultValue !== null) {
      data[field.key] = field.defaultValue
    } else if (field.type === 'switch' || field.type === 'checkbox' || field.type === FieldTypes.SWITCH || field.type === FieldTypes.CHECKBOX) {
      data[field.key] = false
    } else if (field.type === 'multi-option' || field.type === 'multi-select' || field.type === FieldTypes.MULTI_SELECT || field.type === FieldTypes.LIST) {
      data[field.key] = []
    } else if (field.type === 'currency') {
      data[field.key] = { amount: 0, currency: 'USD' }
    } else {
      data[field.key] = ''
    }
  }
  return {
    name: document?.name ?? '',
    data
  }
}

function isEmpty(value) {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

/** Valida nombre y atributos custom obligatorios. Devuelve errores por ruta de campo. */
export function validateDocument(draft, type) {
  const errors = {}
  if (!String(draft?.name ?? '').trim()) errors.name = 'required'
  for (const field of type?.fields ?? []) {
    if (!field.required) continue
    const value = draft?.data?.[field.key]
    if (isEmpty(value)) errors[`data.${field.key}`] = 'required'
  }
  return errors
}

/** Recorta el borrador a los atributos definidos hoy en el tipo. */
export function normalizeDocumentInput(draft, type) {
  const data = {}
  for (const field of type?.fields ?? []) {
    const value = draft?.data?.[field.key]
    if (value === undefined) continue
    if ((field.type === 'number' || field.type === FieldTypes.NUMBER) && value !== '' && value !== null) {
      data[field.key] = Number(value)
    } else if (field.type === 'switch' || field.type === 'checkbox' || field.type === FieldTypes.SWITCH || field.type === FieldTypes.CHECKBOX) {
      data[field.key] = Boolean(value)
    } else if (field.type === 'multi-option' || Array.isArray(value)) {
      data[field.key] = Array.isArray(value) ? value.map((item) => String(item)) : value
    } else {
      data[field.key] = value
    }
  }
  return {
    name: String(draft?.name ?? '').trim(),
    data
  }
}

/** Valor legible de un campo para filtros y resúmenes. */
export function formatDocumentField(field, value, t) {
  const options = {
    emptyText: t('common.emptyValue'),
    trueText: t('common.yes'),
    falseText: t('common.no')
  }
  return formatFieldValue(field, value, options)
}

export function operatorNeedsValue(operator) {
  return !VALUELESS_OPERATORS.includes(operator)
}

export { PREDEFINED_FIELDS }
