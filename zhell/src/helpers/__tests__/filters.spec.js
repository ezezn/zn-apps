import { describe, it, expect } from 'vitest'
import {
  applyList,
  documentFieldValue,
  filterDocuments,
  normalizeFilters,
  normalizeSort,
  sortDocuments
} from '../filters.js'

const type = {
  id: 'tareas',
  fields: [
    { key: 'estado', type: 'select' },
    { key: 'prioridad', type: 'number' },
    { key: 'etiquetas', type: 'multi-select' }
  ]
}

const documents = [
  {
    id: 1,
    name: 'Informe anual',
    createdAt: '2026-01-10T10:00:00.000Z',
    createdBy: 'alice',
    data: { estado: 'abierto', prioridad: 2, etiquetas: ['finanzas', 'urgente'] }
  },
  {
    id: 2,
    name: 'Revisar correo',
    createdAt: '2026-02-10T10:00:00.000Z',
    createdBy: 'bob',
    data: { estado: 'cerrado', prioridad: 5, etiquetas: [] }
  },
  {
    id: 3,
    name: 'Preparar reunión',
    createdAt: '2026-03-10T10:00:00.000Z',
    createdBy: 'alice',
    data: { estado: '', prioridad: 1, etiquetas: ['equipo'] }
  }
]

describe('filters', () => {
  it('lee campos predefinidos y personalizables', () => {
    expect(documentFieldValue(documents[0], 'createdBy')).toBe('alice')
    expect(documentFieldValue(documents[0], 'estado')).toBe('abierto')
    expect(documentFieldValue(documents[0], 'inexistente')).toBeUndefined()
    expect(documentFieldValue(null, 'name')).toBeUndefined()
  })

  it('normaliza filtros y descarta entradas sin campo', () => {
    expect(normalizeFilters([
      { field: ' name ', operator: 'contains', value: 'informe' },
      { field: '' },
      { field: 'estado', operator: 'desconocido', value: 'x' },
      null
    ])).toEqual([
      { field: 'name', operator: 'contains', value: 'informe' },
      { field: 'estado', operator: 'eq', value: 'x' }
    ])
  })

  it('aplica operadores de comparación, texto, listas y vacíos', () => {
    const by = (filters) => filterDocuments(documents, filters, type).map((doc) => doc.id)

    expect(by([{ field: 'estado', operator: 'eq', value: 'abierto' }])).toEqual([1])
    expect(by([{ field: 'estado', operator: 'neq', value: 'abierto' }])).toEqual([2, 3])
    expect(by([{ field: 'name', operator: 'contains', value: 'reunión' }])).toEqual([3])
    expect(by([{ field: 'name', operator: 'contains', value: 'correo' }])).toEqual([2])
    expect(by([{ field: 'prioridad', operator: 'gt', value: '2' }])).toEqual([2])
    expect(by([{ field: 'prioridad', operator: 'lte', value: '2' }])).toEqual([1, 3])
    expect(by([{ field: 'estado', operator: 'empty' }])).toEqual([3])
    expect(by([{ field: 'estado', operator: 'not_empty' }])).toEqual([1, 2])
    expect(by([{ field: 'etiquetas', operator: 'contains', value: 'urgente' }])).toEqual([1])
    expect(by([
      { field: 'estado', operator: 'not_empty' },
      { field: 'prioridad', operator: 'gte', value: '1' }
    ])).toEqual([1, 2])
  })

  it('ordena por campo con dirección y deja los vacíos al final', () => {
    expect(sortDocuments(documents, { field: 'prioridad', direction: 'asc' }, type).map((doc) => doc.id))
      .toEqual([3, 1, 2])
    expect(sortDocuments(documents, { field: 'prioridad', direction: 'desc' }, type).map((doc) => doc.id))
      .toEqual([2, 1, 3])

    const withEmpty = [...documents, { id: 4, name: 'Sin fecha', data: {} }]
    expect(sortDocuments(withEmpty, { field: 'name', direction: 'asc' }, type).map((doc) => doc.id))
      .toHaveLength(4)
    expect(sortDocuments(withEmpty, { field: 'prioridad', direction: 'asc' }, type).at(-1).id).toBe(4)
  })

  it('normaliza el orden por defecto y aplica la especificación de una lista', () => {
    expect(normalizeSort(null)).toEqual({ field: 'createdAt', direction: 'desc' })
    expect(normalizeSort({ field: 'name', direction: 'asc' })).toEqual({ field: 'name', direction: 'asc' })

    const list = {
      filters: [{ field: 'createdBy', operator: 'eq', value: 'alice' }],
      sort: { field: 'name', direction: 'desc' }
    }
    expect(applyList(documents, list, type).map((doc) => doc.id)).toEqual([3, 1])
    expect(applyList(documents, { filters: [], sort: { field: 'name', direction: 'asc' } }, type)
      .map((doc) => doc.id)).toEqual([1, 3, 2])
  })
})
