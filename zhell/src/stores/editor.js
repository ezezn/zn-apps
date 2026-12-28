import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { saveCollection } from '../db/collectionManager.js'
import { readCollection } from './collectionLoad.js'
import {
  builtinListName,
  createDefaultList,
  createField,
  createList,
  createType,
  FIELD_KEY_PATTERN,
  normalizeFilter,
  normalizeFilters,
  normalizeSort,
  RESERVED_FIELD_KEYS,
  sanitizeFieldKey,
  validateSpec
} from '../helpers/spec.js'
import { canEditCollection, normalizeRule } from '../helpers/permissions.js'
import { normalizeFieldType } from '../helpers/fieldKinds.js'
import { i18n } from '../i18n/index.js'
import { useCatalogStore } from './catalog.js'
import { useSessionStore } from './session.js'

/** Genera una clave de campo única dentro del tipo. */
function uniqueFieldKey(type, base) {
  let root = sanitizeFieldKey(base) || 'campo'
  if (RESERVED_FIELD_KEYS.includes(root)) root = `${root}_dato`
  const taken = new Set((type.fields ?? []).map((field) => field.key))
  if (!taken.has(root)) return root
  let counter = 2
  while (taken.has(`${root}_${counter}`)) counter += 1
  return `${root}_${counter}`
}

/**
 * Estado del editor maestro-esclavo de una colección. Mantiene un borrador de
 * la especificación y sólo lo persiste con `save()` (guardado explícito).
 */
export const useEditorStore = defineStore('editor', () => {
  const catalogStore = useCatalogStore()
  const sessionStore = useSessionStore()

  const originalProjectName = ref(null)
  const entry = ref(null)
  const spec = ref(null)
  const baseline = ref('')
  const selectedKey = ref('general')
  const loadedProjectName = ref(null)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')
  const notice = ref('')

  const dirty = computed(() => Boolean(spec.value) && JSON.stringify(spec.value) !== baseline.value)

  function currentLocale() {
    return i18n.global.locale.value
  }

  const validationErrors = computed(() => {
    if (!spec.value) return {}
    return validateSpec(spec.value, {
      existingNames: catalogStore.collections.map((item) => item.projectName),
      originalProjectName: originalProjectName.value
    })
  })

  const hasErrors = computed(() => Object.keys(validationErrors.value).length > 0)

  const canEdit = computed(() => {
    if (!spec.value) return false
    return canEditCollection(
      { createdBy: spec.value.createdBy, permissions: spec.value.permissions },
      sessionStore.user
    )
  })

  async function load(projectName, { force = false } = {}) {
    if (!force && loadedProjectName.value === projectName && spec.value) return
    loading.value = true
    error.value = ''
    notice.value = ''
    try {
      const result = await readCollection(projectName, {
        notFoundKey: 'editor.notFound',
        errorKey: 'editor.loadError'
      })
      if (result.status === 'missing') {
        spec.value = null
        entry.value = null
        loadedProjectName.value = null
        error.value = result.error
        return
      }
      if (result.status === 'error') {
        spec.value = null
        error.value = result.error
        return
      }
      originalProjectName.value = projectName
      entry.value = result.entry
      spec.value = result.spec
      baseline.value = JSON.stringify(result.spec)
      loadedProjectName.value = projectName
      selectedKey.value = 'general'
    } finally {
      loading.value = false
    }
  }

  function select(key) {
    selectedKey.value = key
  }

  function updatePermission(section, rule, action = null) {
    if (!spec.value) return
    if (action) {
      spec.value.permissions.data[action] = normalizeRule(
        rule,
        spec.value.permissions.data[action]?.scope ?? 'owner'
      )
    } else {
      spec.value.permissions[section] = normalizeRule(
        rule,
        spec.value.permissions[section]?.scope ?? 'owner'
      )
    }
  }

  function updateGeneral(patch) {
    if (!spec.value) return
    for (const key of ['displayName', 'description', 'projectName']) {
      if (key in patch) spec.value[key] = String(patch[key] ?? '')
    }
  }

  function addType({ name }) {
    if (!spec.value) return null
    const type = createType({ name: String(name ?? '').trim() })
    spec.value.documentTypes.push(type)
    spec.value.lists.push(createDefaultList(type, currentLocale()))
    selectedKey.value = `type:${type.id}`
    return type
  }

  function updateType(typeId, patch) {
    const type = spec.value?.documentTypes.find((item) => item.id === typeId)
    if (!type) return
    if ('name' in patch) {
      type.name = String(patch.name ?? '')
      const defaultList = spec.value.lists.find((list) => list.typeId === typeId && list.isDefault)
      if (defaultList) defaultList.name = builtinListName(type.name, currentLocale())
    }
    if ('description' in patch) type.description = String(patch.description ?? '')
  }

  function removeType(typeId) {
    if (!spec.value) return
    spec.value.documentTypes = spec.value.documentTypes.filter((type) => type.id !== typeId)
    spec.value.lists = spec.value.lists.filter((list) => list.typeId !== typeId)
    if (selectedKey.value === `type:${typeId}`) selectedKey.value = 'general'
    if (selectedKey.value.startsWith('list:')) {
      const selectedId = selectedKey.value.slice('list:'.length)
      if (!spec.value.lists.some((list) => list.id === selectedId)) selectedKey.value = 'general'
    }
  }

  function addField(typeId, fieldInput) {
    const type = spec.value?.documentTypes.find((item) => item.id === typeId)
    if (!type) return null
    const key = uniqueFieldKey(type, fieldInput?.key)
    const field = createField({ ...fieldInput, key })
    type.fields.push(field)
    return field
  }

  function updateField(typeId, originalKey, fieldInput) {
    const type = spec.value?.documentTypes.find((item) => item.id === typeId)
    if (!type) return null
    const index = type.fields.findIndex((field) => field.key === originalKey)
    if (index < 0) return null

    const next = createField(fieldInput)
    if (!next.key || !FIELD_KEY_PATTERN.test(next.key) || RESERVED_FIELD_KEYS.includes(next.key)) return null
    const duplicate = type.fields.some((field, position) => position !== index && field.key === next.key)
    if (duplicate) return null

    type.fields.splice(index, 1, next)
    return next
  }

  /**
   * Aplica un cambio parcial a un campo por índice. Se usa desde las cards
   * expandibles del editor: permite editar clave, etiqueta, valor por defecto
   * y configuración sin exigir que la clave sea válida en cada pulsación
   * (la validación se muestra al instante y bloquea el guardado).
   */
  function patchField(typeId, index, patch) {
    const type = spec.value?.documentTypes.find((item) => item.id === typeId)
    const field = type?.fields?.[index]
    if (!field) return null
    const next = { ...field, ...patch }
    if ('key' in patch) next.key = sanitizeFieldKey(patch.key)
    if ('type' in patch) next.type = normalizeFieldType(patch.type)
    type.fields.splice(index, 1, next)
    return next
  }

  function removeField(typeId, key) {
    const type = spec.value?.documentTypes.find((item) => item.id === typeId)
    if (!type) return
    type.fields = type.fields.filter((field) => field.key !== key)
  }

  function addList({ typeId, name }) {
    if (!spec.value) return null
    const targetType = spec.value.documentTypes.find((type) => type.id === typeId)
    if (!targetType) return null
    const list = createList({
      typeId: targetType.id,
      name: String(name ?? '').trim() || targetType.name,
      filters: [],
      sort: { field: 'createdAt', direction: 'desc' }
    })
    spec.value.lists.push(list)
    selectedKey.value = `list:${list.id}`
    return list
  }

  function updateList(listId, patch) {
    const list = spec.value?.lists.find((item) => item.id === listId)
    if (!list) return
    if ('sort' in patch) list.sort = normalizeSort({ ...list.sort, ...patch.sort })
    if (list.isDefault) return
    if ('name' in patch) list.name = String(patch.name ?? '')
    if ('typeId' in patch && patch.typeId !== list.typeId) {
      const exists = spec.value.documentTypes.some((type) => type.id === patch.typeId)
      if (exists) list.typeId = patch.typeId
    }
    if ('filters' in patch) list.filters = normalizeFilters(patch.filters)
  }

  function addListFilter(listId) {
    const list = spec.value?.lists.find((item) => item.id === listId)
    if (!list || list.isDefault) return
    list.filters.push(normalizeFilter({ field: 'name', operator: 'eq', value: '' }))
  }

  function updateListFilter(listId, index, patch) {
    const list = spec.value?.lists.find((item) => item.id === listId)
    if (!list || list.isDefault) return
    const filter = list.filters[index]
    if (!filter) return
    Object.assign(filter, normalizeFilter({ ...filter, ...patch }))
  }

  function removeListFilter(listId, index) {
    const list = spec.value?.lists.find((item) => item.id === listId)
    if (!list || list.isDefault) return
    list.filters.splice(index, 1)
  }

  function removeList(listId) {
    if (!spec.value) return
    const list = spec.value.lists.find((item) => item.id === listId)
    if (!list || list.isDefault) return
    spec.value.lists = spec.value.lists.filter((item) => item.id !== listId)
    if (selectedKey.value === `list:${listId}`) selectedKey.value = 'general'
  }

  async function save() {
    if (!spec.value) return null
    if (!canEdit.value) {
      error.value = 'editor.forbidden'
      return null
    }
    if (hasErrors.value) {
      error.value = 'editor.fixErrors'
      return null
    }

    saving.value = true
    error.value = ''
    notice.value = ''
    try {
      const result = await saveCollection({
        previousProjectName: originalProjectName.value,
        spec: spec.value
      })
      spec.value = result.spec
      entry.value = result.entry
      originalProjectName.value = result.spec.projectName
      loadedProjectName.value = result.spec.projectName
      baseline.value = JSON.stringify(result.spec)
      catalogStore.applyEntry(result.entry)
      notice.value = 'editor.saved'
      return result
    } catch {
      error.value = 'editor.saveError'
      return null
    } finally {
      saving.value = false
    }
  }

  function clearNotice() {
    notice.value = ''
  }

  function resetError() {
    error.value = ''
  }

  return {
    originalProjectName,
    entry,
    spec,
    selectedKey,
    loading,
    saving,
    error,
    notice,
    dirty,
    validationErrors,
    hasErrors,
    canEdit,
    load,
    select,
    updateGeneral,
    updatePermission,
    addType,
    updateType,
    removeType,
    addField,
    updateField,
    patchField,
    removeField,
    addList,
    updateList,
    addListFilter,
    updateListFilter,
    removeListFilter,
    removeList,
    save,
    clearNotice,
    resetError
  }
})
