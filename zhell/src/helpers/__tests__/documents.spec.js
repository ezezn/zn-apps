import { describe, it, expect } from 'vitest'
import { FieldTypes } from '@zn-apps/ui-data-core'
import {
  PREDEFINED_ATTRIBUTES,
  buildDocumentFormSchema,
  buildDocumentViewSchema,
  createDocumentDraft,
  normalizeDocumentInput,
  operatorNeedsValue,
  validateDocument
} from '../documents.js'

const t = (key) => key

const type = {
  id: 'tareas',
  name: 'Tareas',
  fields: [
    { key: 'estado', label: 'Estado', type: FieldTypes.SELECT, required: true, defaultValue: 'abierto', options: [{ value: 'abierto', label: 'Abierto' }, { value: 'cerrado', label: 'Cerrado' }] },
    { key: 'prioridad', label: 'Prioridad', type: FieldTypes.NUMBER, required: false, defaultValue: '', options: [] },
    { key: 'activo', label: 'Activo', type: FieldTypes.SWITCH, required: false, defaultValue: true, options: [] }
  ]
}

describe('documents', () => {
  it('expone los atributos predefinidos obligatorios', () => {
    expect(PREDEFINED_ATTRIBUTES.map((attribute) => attribute.key))
      .toEqual(['id', 'name', 'createdAt', 'updatedAt', 'createdBy'])
  })

  it('construye el esquema del formulario con campos custom de ui-data-core', () => {
    const schema = buildDocumentFormSchema({ type, t, errors: { name: 'Required' } })
    const fields = schema.sections[0].fields

    expect(fields[0]).toMatchObject({ path: 'name', type: FieldTypes.TEXT, required: true, error: 'Required' })
    expect(fields[1]).toMatchObject({ path: 'data.estado', type: FieldTypes.SELECT, required: true, default: 'abierto' })
    expect(fields[1].options).toEqual([{ value: 'abierto', label: 'Abierto' }, { value: 'cerrado', label: 'Cerrado' }])
    expect(fields[2]).toMatchObject({ path: 'data.prioridad', type: FieldTypes.NUMBER })
    expect(fields[2].default).toBeUndefined()
    expect(fields[3]).toMatchObject({ path: 'data.activo', type: FieldTypes.SWITCH, default: true })
  })

  it('construye el esquema de vista con secciones predefinida y custom', () => {
    const schema = buildDocumentViewSchema({ type, t })
    expect(schema.sections).toHaveLength(2)
    expect(schema.sections[0].title).toBe('executor.detail.predefinedSection')
    expect(schema.sections[0].fields.map((field) => field.path))
      .toEqual(['id', 'name', 'createdAt', 'updatedAt', 'createdBy'])
    expect(schema.sections[1].title).toBe('executor.detail.customSection')
    expect(schema.sections[1].fields.map((field) => field.path))
      .toEqual(['data.estado', 'data.prioridad', 'data.activo'])

    const emptySchema = buildDocumentViewSchema({ type: { fields: [] }, t })
    expect(emptySchema.sections).toHaveLength(1)
  })

  it('crea borradores con defaults según el tipo del campo', () => {
    const draft = createDocumentDraft({ type })
    expect(draft).toEqual({
      name: '',
      data: { estado: 'abierto', prioridad: '', activo: true }
    })

    const fromDoc = createDocumentDraft({
      type,
      document: { name: 'Existente', data: { estado: 'cerrado', prioridad: 3, activo: false } }
    })
    expect(fromDoc).toEqual({
      name: 'Existente',
      data: { estado: 'cerrado', prioridad: 3, activo: false }
    })
  })

  it('valida nombre y campos obligatorios', () => {
    expect(validateDocument({ name: ' ', data: { estado: '' } }, type)).toEqual({
      name: 'required',
      'data.estado': 'required'
    })
    expect(validateDocument({ name: 'Tarea', data: { estado: 'abierto' } }, type)).toEqual({})
  })

  it('normaliza la entrada al tipo y convierte números y booleanos', () => {
    expect(normalizeDocumentInput({
      name: '  Tarea  ',
      data: { estado: 'abierto', prioridad: '4', activo: 1, sobrante: 'x' }
    }, type)).toEqual({
      name: 'Tarea',
      data: { estado: 'abierto', prioridad: 4, activo: true }
    })
  })

  it('indica qué operadores necesitan valor', () => {
    expect(operatorNeedsValue('empty')).toBe(false)
    expect(operatorNeedsValue('not_empty')).toBe(false)
    expect(operatorNeedsValue('eq')).toBe(true)
  })
})
