import { describe, it, expect } from 'vitest'
import { FieldTypes } from '@zn-apps/ui-data-core'
import {
  DEFAULT_TYPE_ID,
  FIELD_KEY_PATTERN,
  builtinListName,
  createDefaultList,
  createField,
  createList,
  createSpec,
  createType,
  defaultListId,
  formatOptionsText,
  listDisplayName,
  normalizeSpec,
  parseOptionsText,
  sanitizeFieldKey,
  validateSpec
} from '../spec.js'

describe('spec', () => {
  it('crea una spec inicial con un tipo y su lista por defecto', () => {
    const spec = createSpec({
      projectName: 'tareas',
      displayName: 'Tareas',
      createdBy: 'alice',
      now: '2026-01-01T00:00:00.000Z',
      typeName: 'Notas',
      locale: 'es'
    })

    expect(spec.version).toBe(1)
    expect(spec.id).toBe('tareas')
    expect(spec.projectName).toBe('tareas')
    expect(spec.documentTypes).toHaveLength(1)
    expect(spec.documentTypes[0]).toMatchObject({ id: DEFAULT_TYPE_ID, name: 'Notas', fields: [] })
    expect(spec.lists).toHaveLength(1)
    expect(spec.lists[0]).toMatchObject({
      id: defaultListId(DEFAULT_TYPE_ID),
      typeId: DEFAULT_TYPE_ID,
      name: 'Todas las Notas',
      isDefault: true,
      filters: []
    })
    expect(spec.views).toEqual({ pages: [], detail: { mode: 'default' } })
  })

  it('normaliza campos, claves y opciones', () => {
    expect(sanitizeFieldKey(' 2ª Prioridad! ')).toBe('c_2_prioridad')
    expect(sanitizeFieldKey('')).toBe('')
    expect(FIELD_KEY_PATTERN.test('prioridad_2')).toBe(true)

    const field = createField({
      key: 'estado',
      label: 'Estado',
      type: FieldTypes.SELECT,
      required: true,
      options: [{ value: 'abierto', label: '' }, { value: 'abierto', label: 'Duplicada' }, { value: 'cerrado', label: 'Cerrado' }]
    })
    expect(field).toEqual({
      key: 'estado',
      label: 'Estado',
      type: FieldTypes.SELECT,
      required: true,
      defaultValue: '',
      options: [
        { value: 'abierto', label: 'abierto' },
        { value: 'cerrado', label: 'Cerrado' }
      ]
    })

    const unknownType = createField({ key: 'x', label: 'X', type: 'inventado' })
    expect(unknownType.type).toBe(FieldTypes.TEXT)
    expect(createField({ key: 'activo', label: 'Activo', type: FieldTypes.SWITCH, defaultValue: true }).defaultValue).toBe(true)
    expect(createField({ key: 'n', label: 'N', type: FieldTypes.NUMBER, defaultValue: '12' }).defaultValue).toBe(12)
  })

  it('normaliza tipos descartando campos reservados o duplicados', () => {
    const type = createType({
      id: 't1',
      name: 'Tipo',
      fields: [
        { key: 'name', label: 'Reservado' },
        { key: 'estado', label: 'Estado' },
        { key: 'estado', label: 'Duplicado' },
        { key: '', label: 'Vacío' }
      ]
    })
    expect(type.fields.map((field) => field.key)).toEqual(['estado'])
  })

  it('garantiza exactamente una lista por defecto y la coloca primero', () => {
    const raw = {
      projectName: 'tareas',
      displayName: 'Tareas',
      createdBy: 'alice',
      documentTypes: [
        { id: 'a', name: 'A', fields: [] },
        { id: 'b', name: 'B', fields: [] }
      ],
      lists: [
        { id: 'list-1', typeId: 'a', name: 'Abiertas', filters: [{ field: 'name', operator: 'contains', value: 'x' }] },
        { id: 'default-a', typeId: 'a', name: 'Todas', isDefault: true },
        { id: 'list-huerfana', typeId: 'inexistente', name: 'Huérfana' }
      ]
    }
    const spec = normalizeSpec(raw)

    expect(spec.lists.map((list) => list.id)).toEqual([defaultListId('a'), 'list-1', defaultListId('b')])
    expect(spec.lists.filter((list) => list.isDefault)).toHaveLength(2)
    expect(spec.lists[0].filters).toEqual([])
    expect(spec.lists.some((list) => list.id === 'list-huerfana')).toBe(false)
  })

  it('valida la spec y devuelve errores por ruta', () => {
    const spec = createSpec({ projectName: 'tareas', displayName: 'Tareas', createdBy: 'alice' })
    spec.projectName = 'system'
    spec.displayName = ' '
    spec.documentTypes[0].name = ''
    spec.documentTypes[0].fields.push({
      key: 'name',
      label: '',
      type: FieldTypes.SELECT,
      required: false,
      defaultValue: '',
      options: []
    })
    spec.lists[0].name = ''

    const errors = validateSpec(spec, { existingNames: [] })
    expect(errors.projectName).toBe('reserved')
    expect(errors.displayName).toBe('required')
    expect(errors[`type:${DEFAULT_TYPE_ID}:name`]).toBe('required')
    expect(errors[`field:${DEFAULT_TYPE_ID}:name:key`]).toBe('reserved')
    expect(errors[`field:${DEFAULT_TYPE_ID}:name:label`]).toBe('required')
    expect(errors[`field:${DEFAULT_TYPE_ID}:name:options`]).toBe('required')
    expect(errors[`list:${defaultListId(DEFAULT_TYPE_ID)}:name`]).toBe('required')

    const valid = createSpec({ projectName: 'tareas', displayName: 'Tareas', createdBy: 'alice' })
    expect(validateSpec(valid, { existingNames: ['tareas'] })).toEqual({ projectName: 'taken' })
    expect(validateSpec(valid, { existingNames: ['tareas'], originalProjectName: 'tareas' })).toEqual({})
  })

  it('interpreta y formatea las opciones del editor', () => {
    expect(parseOptionsText('abierto|Abierto\ncerrado\n\n| vacia'))
      .toEqual([
        { value: 'abierto', label: 'Abierto' },
        { value: 'cerrado', label: 'cerrado' }
      ])
    expect(formatOptionsText([
      { value: 'abierto', label: 'Abierto' },
      { value: 'cerrado', label: 'cerrado' }
    ])).toBe('abierto|Abierto\ncerrado')
  })

  it('construye listas y listas por defecto con nombre derivado del tipo', () => {
    const type = createType({ id: 't1', name: 'Tarea' })
    expect(createDefaultList(type, 'es')).toMatchObject({ id: 'default-t1', typeId: 't1', name: 'Todas las Tareas', isDefault: true })
    expect(builtinListName('Nota', 'es')).toBe('Todas las Notas')
    expect(builtinListName('Documento', 'es')).toBe('Todos los Documentos')
    expect(builtinListName('Note', 'en')).toBe('All Notes')
    expect(listDisplayName({ isDefault: true, name: 'Viejo nombre' }, type, 'es')).toBe('Todas las Tareas')
    expect(listDisplayName({ isDefault: false, name: 'Abiertas' }, type, 'es')).toBe('Abiertas')
    const list = createList({ typeId: 't1', name: 'Abiertas', isDefault: true, filters: [{ field: 'estado', operator: 'eq', value: 'abierto' }] })
    expect(list.isDefault).toBe(true)
    expect(list.filters).toEqual([])
  })
})
