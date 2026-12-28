import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { readCollection } from './collectionLoad.js'
import { dataRepository } from '../db/dataRepository.js'
import { applyList } from '../helpers/filters.js'
import {
  normalizeDocumentInput,
  nowIso,
  resolveFieldOptions,
  validateDocument
} from '../helpers/documents.js'
import { normalizeAttributeConfig } from '../helpers/attributeTypes.js'
import { isAttributeField } from '../helpers/fieldKinds.js'
import { DATA_ACTIONS, canUseData, canViewCollection } from '../helpers/permissions.js'
import { useSessionStore } from './session.js'

/**
 * Estado del ejecutor de una colección: consume la especificación guardada,
 * navega tipos y listas (la lista por defecto primero) y gestiona los
 * documentos reales de la colección para el usuario actual.
 */
export const useExecutorStore = defineStore('executor', () => {
  const sessionStore = useSessionStore()

  const projectName = ref(null)
  const entry = ref(null)
  const spec = ref(null)
  const loading = ref(false)
  const error = ref('')
  const loadedProjectName = ref(null)

  const selectedTypeId = ref(null)
  const selectedListId = ref(null)

  const documents = ref([])
  /** Documentos cargados por tipo para resolver opciones de listas y selectores. */
  const documentsByType = ref({})
  const documentsLoading = ref(false)
  const saving = ref(false)
  const docError = ref('')

  const types = computed(() => spec.value?.documentTypes ?? [])
  const lists = computed(() => spec.value?.lists ?? [])
  const context = computed(() => spec.value
    ? { createdBy: spec.value.createdBy, permissions: spec.value.permissions }
    : null)

  /** Acceso a datos por acción (`read` | `create` | `update` | `delete`). */
  const dataAccess = computed(() => Object.fromEntries(
    DATA_ACTIONS.map((action) => [action, canUseData(context.value, action, sessionStore.user)])
  ))

  const canRead = computed(() => dataAccess.value.read)
  const canCreate = computed(() => dataAccess.value.create)
  const canUpdate = computed(() => dataAccess.value.update)
  const canDelete = computed(() => dataAccess.value.delete)

  const selectedType = computed(() =>
    types.value.find((type) => type.id === selectedTypeId.value) ?? null
  )
  const selectedList = computed(() =>
    lists.value.find((list) => list.id === selectedListId.value) ?? null
  )
  const visibleDocuments = computed(() =>
    applyList(documents.value, selectedList.value, selectedType.value)
  )

  function listsForType(typeId) {
    return lists.value.filter((list) => list.typeId === typeId)
  }

  async function load(name, { force = false } = {}) {
    if (!force && loadedProjectName.value === name && spec.value) return
    loading.value = true
    error.value = ''
    docError.value = ''
    try {
      const result = await readCollection(name, {
        notFoundKey: 'executor.notFound',
        errorKey: 'executor.loadError'
      })
      if (result.status === 'missing') {
        entry.value = null
        spec.value = null
        loadedProjectName.value = null
        error.value = result.error
        return
      }
      if (result.status === 'error') {
        error.value = result.error
        return
      }
      projectName.value = name
      entry.value = result.entry
      spec.value = result.spec
      loadedProjectName.value = name

      if (!canViewCollection({ createdBy: result.spec.createdBy, permissions: result.spec.permissions }, sessionStore.user)
        || !canRead.value) {
        return
      }
      documentsByType.value = {}
      selectInitial()
      ensureOptionsData()
    } finally {
      loading.value = false
    }
  }

  function selectInitial() {
    const firstType = types.value[0] ?? null
    if (firstType) selectType(firstType.id)
  }

  function selectType(typeId) {
    const type = types.value.find((item) => item.id === typeId)
    if (!type) return
    selectedTypeId.value = typeId
    const firstList = listsForType(typeId)[0] ?? null
    selectedListId.value = firstList?.id ?? null
    loadDocuments()
  }

  function selectList(listId) {
    const list = lists.value.find((item) => item.id === listId)
    if (!list) return
    selectedListId.value = list.id
    selectedTypeId.value = list.typeId
    loadDocuments()
  }

  function setDocumentsForType(typeId, list) {
    documentsByType.value = { ...documentsByType.value, [typeId]: list }
  }

  async function loadDocuments() {
    if (!loadedProjectName.value || !selectedTypeId.value) {
      documents.value = []
      return
    }
    const typeId = selectedTypeId.value
    documentsLoading.value = true
    docError.value = ''
    try {
      documents.value = await dataRepository.listByType(loadedProjectName.value, typeId)
      setDocumentsForType(typeId, documents.value)
    } catch {
      docError.value = 'executor.loadError'
    } finally {
      documentsLoading.value = false
    }
  }

  async function ensureDocumentsForType(typeId) {
    if (!loadedProjectName.value || !typeId) return []
    if (Array.isArray(documentsByType.value[typeId])) return documentsByType.value[typeId]
    try {
      const list = await dataRepository.listByType(loadedProjectName.value, typeId)
      setDocumentsForType(typeId, list)
      return list
    } catch {
      return []
    }
  }

  /** Tipos de documento referenciados por fuentes de opciones y selectores. */
  function referencedTypeIds() {
    const ids = new Set()
    const currentSpec = spec.value
    if (!currentSpec) return ids
    for (const type of currentSpec.documentTypes ?? []) {
      for (const field of type.fields ?? []) {
        if (!isAttributeField(field.type)) continue
        const config = normalizeAttributeConfig(field.type, field.config)
        if (field.type === 'single-option' || field.type === 'multi-option') {
          if (config?.behavior?.source === 'list' && config.behavior.listId) {
            const list = (currentSpec.lists ?? []).find((item) => item.id === config.behavior.listId)
            if (list) ids.add(list.typeId)
          }
        } else if (field.type === 'document-picker') {
          if (config?.behavior?.listId) {
            const list = (currentSpec.lists ?? []).find((item) => item.id === config.behavior.listId)
            if (list) ids.add(list.typeId)
          } else {
            const allowed = Array.isArray(config?.behavior?.documentTypes) ? config.behavior.documentTypes : []
            if (allowed.length > 0) allowed.forEach((typeId) => ids.add(typeId))
            else (currentSpec.documentTypes ?? []).forEach((item) => ids.add(item.id))
          }
        }
      }
    }
    return ids
  }

  function ensureOptionsData() {
    return Promise.all([...referencedTypeIds()].map((typeId) => ensureDocumentsForType(typeId)))
  }

  function resolveOptions(field) {
    return resolveFieldOptions(field, {
      spec: spec.value,
      documentsByType: documentsByType.value
    })
  }

  async function createDocumentFromDraft(draft) {
    if (!canCreate.value || !selectedType.value) return { ok: false, errors: null }
    const errors = validateDocument(draft, selectedType.value)
    if (Object.keys(errors).length > 0) return { ok: false, errors }

    saving.value = true
    docError.value = ''
    try {
      const payload = normalizeDocumentInput(draft, selectedType.value)
      const created = await dataRepository.create(
        loadedProjectName.value,
        selectedType.value.id,
        payload,
        { user: sessionStore.user, now: nowIso() }
      )
      documents.value = [...documents.value, created]
      setDocumentsForType(selectedType.value.id, documents.value)
      return { ok: true, document: created }
    } catch {
      docError.value = 'executor.saveError'
      return { ok: false, errors: null }
    } finally {
      saving.value = false
    }
  }

  async function updateDocumentFromDraft(id, draft) {
    if (!canUpdate.value || !selectedType.value) return { ok: false, errors: null }
    const errors = validateDocument(draft, selectedType.value)
    if (Object.keys(errors).length > 0) return { ok: false, errors }

    saving.value = true
    docError.value = ''
    try {
      const payload = normalizeDocumentInput(draft, selectedType.value)
      const updated = await dataRepository.update(loadedProjectName.value, id, payload, nowIso())
      if (!updated) return { ok: false, errors: null }
      documents.value = documents.value.map((document) => document.id === id ? updated : document)
      setDocumentsForType(selectedType.value.id, documents.value)
      return { ok: true, document: updated }
    } catch {
      docError.value = 'executor.saveError'
      return { ok: false, errors: null }
    } finally {
      saving.value = false
    }
  }

  async function removeDocument(id) {
    if (!canDelete.value) return false
    saving.value = true
    docError.value = ''
    try {
      await dataRepository.remove(loadedProjectName.value, id)
      documents.value = documents.value.filter((document) => document.id !== id)
      setDocumentsForType(selectedType.value.id, documents.value)
      return true
    } catch {
      docError.value = 'executor.removeError'
      return false
    } finally {
      saving.value = false
    }
  }

  return {
    projectName,
    entry,
    spec,
    loading,
    error,
    selectedTypeId,
    selectedListId,
    documents,
    documentsByType,
    documentsLoading,
    saving,
    docError,
    types,
    lists,
    context,
    canRead,
    canCreate,
    canUpdate,
    canDelete,
    selectedType,
    selectedList,
    visibleDocuments,
    listsForType,
    load,
    selectInitial,
    selectType,
    selectList,
    loadDocuments,
    ensureDocumentsForType,
    ensureOptionsData,
    resolveOptions,
    createDocumentFromDraft,
    updateDocumentFromDraft,
    removeDocument
  }
})
