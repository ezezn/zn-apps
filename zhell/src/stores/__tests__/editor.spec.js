import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createSpec, defaultListId } from '../../helpers/spec.js'
import { useEditorStore } from '../editor.js'
import { useSessionStore } from '../session.js'
import { i18n } from '../../i18n/index.js'

vi.mock('../../db/collectionManager.js', () => ({
  loadCollection: vi.fn(),
  saveCollection: vi.fn()
}))

vi.mock('../../db/catalogRepository.js', () => ({
  catalogRepository: {
    list: vi.fn(async () => []),
    get: vi.fn(),
    put: vi.fn(),
    remove: vi.fn()
  }
}))

const { loadCollection, saveCollection } = await import('../../db/collectionManager.js')

describe('editor store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    i18n.global.locale.value = 'es'
    vi.clearAllMocks()
    const spec = createSpec({
      projectName: 'tareas',
      displayName: 'Tareas',
      createdBy: 'alice',
      typeName: 'Tareas'
    })
    loadCollection.mockResolvedValue({
      entry: { projectName: 'tareas', displayName: 'Tareas' },
      spec
    })
  })

  it('carga el borrador y sólo permite editar al creador o usuarios autorizados', async () => {
    const store = useEditorStore()
    const session = useSessionStore()
    session.setUser({ id: 'alice', name: 'Alice', role: 'admin' })

    await store.load('tareas')
    expect(store.spec.displayName).toBe('Tareas')
    expect(store.canEdit).toBe(true)
    expect(store.dirty).toBe(false)

    session.setUser({ id: 'bob', name: 'Bob', role: 'user' })
    expect(store.canEdit).toBe(false)
    expect(await store.save()).toBeNull()
    expect(store.error).toBe('editor.forbidden')
  })

  it('mantiene tipos, atributos y listas por defecto sincronizados en el borrador', async () => {
    const store = useEditorStore()
    await store.load('tareas')

    const type = store.addType({ name: 'Proyectos' })
    expect(store.selectedKey).toBe(`type:${type.id}`)
    const defaultList = store.spec.lists.find((list) => list.id === defaultListId(type.id))
    expect(defaultList.isDefault).toBe(true)
    expect(defaultList.name).toBe('Todos los Proyectos')

    store.updateType(type.id, { name: 'Notas' })
    expect(defaultList.name).toBe('Todas las Notas')
    store.updateList(defaultList.id, { name: 'No permitido' })
    expect(defaultList.name).toBe('Todas las Notas')
    store.updateType(type.id, { name: 'Proyectos' })

    const field = store.addField(type.id, { key: 'estado', label: 'Estado', type: 'text' })
    expect(field.key).toBe('estado')
    expect(store.addField(type.id, { key: 'estado', label: 'Duplicado', type: 'text' }).key).toBe('estado_2')

    const updated = store.updateField(type.id, 'estado', { key: 'prioridad', label: 'Prioridad', type: 'number' })
    expect(updated.key).toBe('prioridad')
    expect(store.updateField(type.id, 'prioridad', { key: 'name', label: 'Reservado' })).toBeNull()

    store.removeField(type.id, 'prioridad')
    expect(store.spec.documentTypes.find((item) => item.id === type.id).fields).toHaveLength(1)

    const list = store.addList({ typeId: type.id, name: 'Activos' })
    store.addListFilter(list.id)
    store.updateListFilter(list.id, 0, { field: 'name', operator: 'contains', value: 'web' })
    expect(list.filters).toEqual([{ field: 'name', operator: 'contains', value: 'web' }])
    store.removeListFilter(list.id, 0)
    expect(list.filters).toEqual([])

    store.removeList(list.id)
    expect(store.spec.lists.some((item) => item.id === list.id)).toBe(false)

    store.removeType(type.id)
    expect(store.spec.documentTypes.some((item) => item.id === type.id)).toBe(false)
    expect(store.spec.lists.some((item) => item.typeId === type.id)).toBe(false)
  })

  it('valida antes de guardar y persiste mediante saveCollection', async () => {
    const store = useEditorStore()
    const session = useSessionStore()
    session.setUser({ id: 'alice', name: 'Alice', role: 'admin' })
    await store.load('tareas')

    store.updateGeneral({ displayName: '  ' })
    expect(store.hasErrors).toBe(true)
    expect(store.validationErrors.displayName).toBe('required')
    expect(await store.save()).toBeNull()
    expect(store.error).toBe('editor.fixErrors')
    expect(saveCollection).not.toHaveBeenCalled()

    store.updateGeneral({ displayName: 'Tareas v2' })
    store.updatePermission('view', { scope: 'restricted', users: ['bob', 'bob'] })
    expect(store.spec.permissions.view).toEqual({ scope: 'restricted', users: ['bob'] })

    saveCollection.mockImplementation(async ({ spec }) => ({
      entry: { projectName: spec.projectName, displayName: spec.displayName },
      spec: { ...spec, updatedAt: '2026-02-01T00:00:00.000Z' }
    }))
    const result = await store.save()

    expect(result).not.toBeNull()
    expect(store.dirty).toBe(false)
    expect(store.notice).toBe('editor.saved')
    expect(saveCollection).toHaveBeenCalledWith({
      previousProjectName: 'tareas',
      spec: expect.objectContaining({ displayName: 'Tareas v2' })
    })
  })

  it('informa notFound cuando falta la colección', async () => {
    loadCollection.mockResolvedValue({ entry: null, spec: null })
    const store = useEditorStore()
    await store.load('inexistente')
    expect(store.spec).toBeNull()
    expect(store.error).toBe('editor.notFound')
  })
})
