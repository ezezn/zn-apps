/**
 * Documentos: atributos predefinidos obligatorios + datos customizables bajo
 * `data`. Los constructores de esquema alimentan `ZnDataForm` / `ZnDataView`
 * de las librerías `ui-data-*` usando el mismo contrato de `ui-data-core`.
 */

import { FieldTypes, normalizeOptions } from '@zn-apps/ui-data-core'
import { VALUELESS_OPERATORS, applyList } from './filters.js'
import { PREDEFINED_ATTRIBUTES, PREDEFINED_ATTRIBUTE_KEYS } from './predefinedFields.js'
import { attributeToSchemaField, normalizeAttributeConfig } from './attributeTypes.js'
import {
  isAttributeField,
  isBooleanField,
  isCurrencyField,
  isMultiValueField,
  isNumericField,
  isOptionField
} from './fieldKinds.js'

/** Atributos predefinidos obligatorios en todo documento (re-export). */
export { PREDEFINED_ATTRIBUTES }

export function nowIso() {
  return new Date().toISOString()
}

function fieldConfig(field) {
  return isAttributeField(field?.type) ? normalizeAttributeConfig(field.type, field.config) : {}
}

function documentAttributeValue(document, key) {
  if (PREDEFINED_ATTRIBUTE_KEYS.includes(key)) return document?.[key]
  return document?.data?.[key]
}

/**
 * Resuelve las opciones efectivas de un campo en el ejecutor: opciones en
 * línea, documentos de una lista configurada o documentos permitidos por el
 * selector de documento.
 */
export function resolveFieldOptions(field, { spec = null, documentsByType = {} } = {}) {
  if (!field) return []
  const config = fieldConfig(field)
  const byType = documentsByType || {}

  function documentsForList(listId) {
    const list = (spec?.lists ?? []).find((item) => item.id === listId)
    if (!list) return []
    const type = (spec?.documentTypes ?? []).find((item) => item.id === list.typeId) ?? null
    return applyList(byType[list.typeId] ?? [], list, type)
  }

  if (field.type === 'single-option' || field.type === 'multi-option') {
    if (config?.behavior?.source === 'list') {
      const valueKey = config.behavior.valueField || 'id'
      const labelKey = config.behavior.labelField || 'name'
      const seen = new Set()
      const options = []
      for (const document of documentsForList(config.behavior.listId)) {
        const rawValue = documentAttributeValue(document, valueKey)
        if (rawValue === undefined || rawValue === null || rawValue === '') continue
        const value = String(rawValue)
        if (seen.has(value)) continue
        seen.add(value)
        const rawLabel = documentAttributeValue(document, labelKey)
        options.push({ value, label: String(rawLabel ?? value) })
      }
      return options
    }
    return normalizeOptions(field.options)
  }

  if (field.type === 'document-picker') {
    let documents = []
    if (config?.behavior?.listId) {
      documents = documentsForList(config.behavior.listId)
    } else {
      const allowed = Array.isArray(config?.behavior?.documentTypes)
        ? config.behavior.documentTypes
        : []
      const typeIds = allowed.length > 0
        ? allowed
        : (spec?.documentTypes ?? []).map((type) => type.id)
      documents = typeIds.flatMap((typeId) => byType[typeId] ?? [])
    }
    return documents.map((document) => ({
      value: String(document.id),
      label: String(document.name ?? document.id)
    }))
  }

  return normalizeOptions(field.options)
}

/** Convierte un atributo custom de la spec en un campo de esquema `ui-data-*`. */
export function customFieldToSchemaField(field, resolveOptions = null) {
  // Nuevo sistema de tipos de atributo
  if (isAttributeField(field?.type)) {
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
    if (resolveOptions && (isOptionField(field.type) || field.type === 'document-picker')) {
      schemaField.options = resolveOptions(field)
    }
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

  if (isOptionField(type)) {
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
  if (isBooleanField(type)) {
    if (field.defaultValue === true) schemaField.default = true
  } else if (field.defaultValue !== '' && field.defaultValue !== undefined && field.defaultValue !== null) {
    schemaField.default = field.defaultValue
  }
  return schemaField
}

/** Esquema de formulario (crear/editar documento) para `ZnDataForm`. */
export function buildDocumentFormSchema({ type, t, errors = {}, resolveOptions = null }) {
  const customFields = (type?.fields ?? []).map((field) => {
    const schemaField = customFieldToSchemaField(field, resolveOptions)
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
export function buildDocumentViewSchema({ type, t, resolveOptions = null }) {
  const customFields = (type?.fields ?? []).map((field) => customFieldToSchemaField(field, resolveOptions))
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
    } else if (isBooleanField(field.type)) {
      data[field.key] = false
    } else if (isMultiValueField(field.type)) {
      data[field.key] = []
    } else if (isCurrencyField(field.type)) {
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+()\d\s.-]{6,}$/
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/

function isValidUrl(value) {
  if (String(value).startsWith('/')) return true
  try {
    const parsed = new URL(String(value))
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)
  } catch {
    return false
  }
}

function isValidPattern(pattern, value) {
  try {
    return new RegExp(pattern).test(String(value))
  } catch {
    return true
  }
}

/** Valida nombre y atributos custom según su comportamiento y validación. */
export function validateDocument(draft, type) {
  const errors = {}
  if (!String(draft?.name ?? '').trim()) errors.name = 'required'
  for (const field of type?.fields ?? []) {
    const path = `data.${field.key}`
    const value = draft?.data?.[field.key]
    const config = fieldConfig(field)
    if (isEmpty(value)) {
      if (field.required) errors[path] = 'required'
      continue
    }

    if (field.type === 'number') {
      const number = Number(value)
      if (!Number.isFinite(number)) {
        errors[path] = 'format'
        continue
      }
      if (config?.behavior?.integer && !Number.isInteger(number)) {
        errors[path] = 'integer'
        continue
      }
      if (config?.behavior?.negative === false && number < 0) {
        errors[path] = 'negative'
        continue
      }
      const min = config?.behavior?.min
      if (min !== null && min !== undefined && min !== '' && number < Number(min)) {
        errors[path] = 'min'
        continue
      }
      const max = config?.behavior?.max
      if (max !== null && max !== undefined && max !== '' && number > Number(max)) {
        errors[path] = 'max'
        continue
      }
    }

    if (typeof value === 'string') {
      const pattern = config?.validation?.pattern
      if (typeof pattern === 'string' && pattern.trim() !== '' && !isValidPattern(pattern, value)) {
        errors[path] = 'pattern'
        continue
      }
      if (field.type === 'email' && config?.validation?.email !== false && !EMAIL_PATTERN.test(value)) {
        errors[path] = 'email'
        continue
      }
      if (field.type === 'url' && config?.validation?.url !== false && !isValidUrl(value)) {
        errors[path] = 'url'
        continue
      }
      if (field.type === 'phone' && config?.validation?.phone !== false && !PHONE_PATTERN.test(value)) {
        errors[path] = 'phone'
        continue
      }
      if (field.type === 'color' && config?.validation?.hex !== false && !HEX_PATTERN.test(value)) {
        errors[path] = 'hex'
        continue
      }
      const maxLength = Number(config?.behavior?.maxLength)
      if (Number.isFinite(maxLength) && maxLength > 0 && value.length > maxLength) {
        errors[path] = 'maxLength'
      }
    }
  }
  return errors
}

/** Recorta el borrador a los atributos definidos hoy en el tipo. */
export function normalizeDocumentInput(draft, type) {
  const data = {}
  for (const field of type?.fields ?? []) {
    const value = draft?.data?.[field.key]
    if (value === undefined) continue
    if (isNumericField(field.type) && value !== '' && value !== null) {
      data[field.key] = Number(value)
    } else if (isBooleanField(field.type)) {
      data[field.key] = Boolean(value)
    } else if (isMultiValueField(field.type) || Array.isArray(value)) {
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

export function operatorNeedsValue(operator) {
  return !VALUELESS_OPERATORS.includes(operator)
}
