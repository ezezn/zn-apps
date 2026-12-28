import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createSpec } from '../../helpers/spec.js'
import { useExecutorStore } from '../executor.js'
import { useSessionStore } from '../session.js'

vi.mock('../../db/collectionManager.js', () => ({
  loadCollection: vi.fn(),
  saveCollection: vi.fn()
}))

vi.mock('../../db/dataRepository.js', () => ({
  dataRepository: {
    listByType: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn()
  }
}))

const { loadCollection } = await import('../../db/collectionManager.js')
const { dataRepository } = await import('../../db/dataRepository.js')

function buildSpec() {
  const spec = createSpec({
    projectName: 'tareas',
    displayName: 'Tareas',
    createdBy: 'alice',
    typeName: 'Tareas',
    locale: 'es'
  })
  spec.permissions.data.create = { scope: 'restricted', users: ['bob'] }
  spec.permissions.data.update = { scope: 'restricted', users: ['bob'] }
  spec.permissions.data.delete = { scope: 'owner', users: [] }
  spec.documentTypes[0].fields.push({
    key: 'estado',
    label: 'Estado',
    type: 'select',
    required: true,
    defaultValue: '',
    options: [{ value: 'abierto', label: 'Abierto' }, { value: 'cerrado', label: 'Cerrado' }]
  })
  spec.lists.push({
    id: 'list-abiertas',
    typeId: spec.documentTypes[0].id,
    name: 'Abiertas',
    isDefault: false,
    filters: [{ field: 'estado', operator: 'eq', value: 'abierto' }],
    sort: { field: 'name', direction: 'asc' }
  })
  return spec
}

describe('executor store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    const spec = buildSpec()
    loadCollection.mockResolvedValue({
      entry: { projectName: spec.projectName, displayName: spec.displayName },
      spec
    })
    dataRepository.listByType.mockResolvedValue([
      { id: 1, typeId: 'documentos', name: 'Beta', data: { estado: 'abierto' }, createdAt: '2026-01-01', updatedAt: '2026-01-01', createdBy: 'alice' },
      { id: 2, typeId: 'documentos', name: 'Alfa', data: { estado: 'cerrado' }, createdAt: '2026-01-02', updatedAt: '2026-01-02', createdBy: 'alice' }
    ])
  })

  it('carga la spec, selecciona la lista por defecto y filtra al cambiar de lista', async () => {
    const store = useExecutorStore()
    await store.load('tareas')

    expect(store.spec.displayName).toBe('Tareas')
    expect(store.selectedListId).toBe('default-documentos')
    expect(store.visibleDocuments.map((doc) => doc.id)).toEqual([2, 1])
    expect(dataRepository.listByType).toHaveBeenCalledWith('tareas', 'documentos')

    store.selectList('list-abiertas')
    expect(store.visibleDocuments.map((doc) => doc.id)).toEqual([1])
  })

  it('respeta permisos de datos según el usuario actual', async () => {
    const store = useExecutorStore()
    const session = useSessionStore()
    session.setUser({ id: 'carol', name: 'Carol' })

    await store.load('tareas')
    expect(store.canRead).toBe(true)
    expect(store.canCreate).toBe(false)
    expect(await store.createDocumentFromDraft({ name: 'X', data: { estado: 'abierto' } })).toEqual({ ok: false, errors: null })

    session.setUser({ id: 'bob', name: 'Bob', role: 'creator' })
    expect(store.canCreate).toBe(true)
    expect(store.canUpdate).toBe(true)
    expect(store.canDelete).toBe(false)

    session.setUser({ id: 'alice', name: 'Alice', role: 'admin' })
    expect(store.canDelete).toBe(true)
  })

  it('crea, actualiza y elimina documentos válidos', async () => {
    const store = useExecutorStore()
    const session = useSessionStore()
    session.setUser({ id: 'alice', name: 'Alice', role: 'admin' })
    await store.load('tareas')

    const invalid = await store.createDocumentFromDraft({ name: '', data: {} })
    expect(invalid.ok).toBe(false)
    expect(invalid.errors).toEqual({ name: 'required', 'data.estado': 'required' })
    expect(dataRepository.create).not.toHaveBeenCalled()

    dataRepository.create.mockResolvedValue({ id: 3, typeId: 'documentos', name: 'Nueva', data: { estado: 'abierto' } })
    const created = await store.createDocumentFromDraft({ name: ' Nueva ', data: { estado: 'abierto' } })
    expect(created.ok).toBe(true)
    expect(store.documents).toHaveLength(3)

    dataRepository.update.mockResolvedValue({ id: 3, typeId: 'documentos', name: 'Editada', data: { estado: 'cerrado' } })
    const updated = await store.updateDocumentFromDraft(3, { name: 'Editada', data: { estado: 'cerrado' } })
    expect(updated.ok).toBe(true)
    expect(store.documents.find((doc) => doc.id === 3).name).toBe('Editada')

    dataRepository.remove.mockResolvedValue(undefined)
    expect(await store.removeDocument(3)).toBe(true)
    expect(store.documents).toHaveLength(2)
  })

  it('expone error de no encontrado cuando falta la colección', async () => {
    loadCollection.mockResolvedValue({ entry: null, spec: null })
    const store = useExecutorStore()
    await store.load('inexistente')
    expect(store.spec).toBeNull()
    expect(store.error).toBe('executor.notFound')
  })
})
