import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { loadCollection } from '../db/collectionManager.js'
import {
  createDocument,
  deleteDocument as deleteDocumentRecord,
  listDocuments,
  updateDocument as updateDocumentRecord
} from '../db/collectionExecutor.js'
import { applyList } from '../helpers/filters.js'
import {
  normalizeDocumentInput,
  nowIso,
  validateDocument
} from '../helpers/documents.js'
import { canUseData, canViewCollection } from '../helpers/permissions.js'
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
  const documentsLoading = ref(false)
  const saving = ref(false)
  const docError = ref('')

  const types = computed(() => spec.value?.documentTypes ?? [])
  const lists = computed(() => spec.value?.lists ?? [])
  const context = computed(() => spec.value
    ? { createdBy: spec.value.createdBy, permissions: spec.value.permissions }
    : null)

  const canRead = computed(() => Boolean(context.value) && canUseData(context.value, 'read', sessionStore.user))
  const canCreate = computed(() => Boolean(context.value) && canUseData(context.value, 'create', sessionStore.user))
  const canUpdate = computed(() => Boolean(context.value) && canUseData(context.value, 'update', sessionStore.user))
  const canDelete = computed(() => Boolean(context.value) && canUseData(context.value, 'delete', sessionStore.user))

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
      const result = await loadCollection(name)
      if (!result.entry || !result.spec) {
        entry.value = null
        spec.value = null
        loadedProjectName.value = null
        error.value = 'executor.notFound'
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
      selectInitial()
    } catch {
      error.value = 'executor.loadError'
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
    if (selectedTypeId.value !== list.typeId) {
      selectedTypeId.value = list.typeId
      loadDocuments()
    } else {
      loadDocuments()
    }
  }

  async function loadDocuments() {
    if (!loadedProjectName.value || !selectedTypeId.value) {
      documents.value = []
      return
    }
    documentsLoading.value = true
    docError.value = ''
    try {
      documents.value = await listDocuments(loadedProjectName.value, selectedTypeId.value)
      // Descarta selección de documento si ya no existe en la lista.
    } catch {
      docError.value = 'executor.loadError'
    } finally {
      documentsLoading.value = false
    }
  }

  async function createDocumentFromDraft(draft) {
    if (!canCreate.value || !selectedType.value) return { ok: false, errors: null }
    const errors = validateDocument(draft, selectedType.value)
    if (Object.keys(errors).length > 0) return { ok: false, errors }

    saving.value = true
    docError.value = ''
    try {
      const payload = normalizeDocumentInput(draft, selectedType.value)
      const created = await createDocument(
        loadedProjectName.value,
        selectedType.value.id,
        payload,
        { user: sessionStore.user, now: nowIso() }
      )
      documents.value = [...documents.value, created]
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
      const updated = await updateDocumentRecord(loadedProjectName.value, id, payload, nowIso())
      if (!updated) return { ok: false, errors: null }
      documents.value = documents.value.map((document) => document.id === id ? updated : document)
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
      await deleteDocumentRecord(loadedProjectName.value, id)
      documents.value = documents.value.filter((document) => document.id !== id)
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
    createDocumentFromDraft,
    updateDocumentFromDraft,
    removeDocument
  }
})
