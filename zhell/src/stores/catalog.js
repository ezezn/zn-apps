import { defineStore } from 'pinia'
import { ref } from 'vue'
import { catalogRepository } from '../db/catalogRepository.js'
import {
  createCollection as createCollectionRecord,
  removeCollection as removeCollectionRecord
} from '../db/collectionManager.js'

/** Catálogo de colecciones visible en el lanzador (Home). */
export const useCatalogStore = defineStore('catalog', () => {
  const collections = ref([])
  const loaded = ref(false)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')

  async function load({ force = false } = {}) {
    if (loaded.value && !force) return
    loading.value = true
    error.value = ''
    try {
      collections.value = await catalogRepository.list()
      loaded.value = true
    } catch {
      error.value = 'home.loadError'
    } finally {
      loading.value = false
    }
  }

  async function createCollection(payload) {
    saving.value = true
    error.value = ''
    try {
      const result = await createCollectionRecord(payload)
      applyEntry(result.entry)
      return result
    } catch (cause) {
      const code = String(cause?.message ?? '')
      if (code.startsWith('invalid-project-name:')) error.value = 'home.projectNameError'
      else error.value = 'home.createError'
      return null
    } finally {
      saving.value = false
    }
  }

  async function removeCollection(projectName) {
    saving.value = true
    error.value = ''
    try {
      await removeCollectionRecord(projectName)
      collections.value = collections.value.filter((entry) => entry.projectName !== projectName)
      return true
    } catch {
      error.value = 'home.removeError'
      return false
    } finally {
      saving.value = false
    }
  }

  /** Inserta o reemplaza una entrada (por ejemplo tras guardar en el editor). */
  function applyEntry(entry) {
    if (!entry) return
    collections.value = [
      ...collections.value.filter((item) => item.projectName !== entry.projectName),
      entry
    ].sort((a, b) => String(a.displayName).localeCompare(String(b.displayName), 'es'))
  }

  async function refresh() {
    loaded.value = false
    await load({ force: true })
  }

  return {
    collections,
    loaded,
    loading,
    saving,
    error,
    load,
    refresh,
    createCollection,
    removeCollection,
    applyEntry
  }
})
