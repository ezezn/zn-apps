import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { usersRepository } from '../db/usersRepository.js'

export const useUsersStore = defineStore('users', () => {
  const users = ref([])
  const loaded = ref(false)
  const loading = ref(false)
  const saving = ref(false)
  /** i18n key suffix, e.g. `loadError` → `users.loadError`. */
  const error = ref(null)

  const sortedUsers = computed(() => [...users.value].sort((a, b) => a.name.localeCompare(b.name)))
  const isEmpty = computed(() => loaded.value && users.value.length === 0)

  async function load({ force = false } = {}) {
    if (loading.value || (loaded.value && !force)) return
    loading.value = true
    error.value = null
    try {
      users.value = await usersRepository.list()
      loaded.value = true
    } catch {
      error.value = 'loadError'
    } finally {
      loading.value = false
    }
  }

  async function createUser(payload) {
    saving.value = true
    error.value = null
    try {
      const user = await usersRepository.create(payload)
      users.value = [...users.value, user]
      return user
    } catch {
      error.value = 'saveError'
      return null
    } finally {
      saving.value = false
    }
  }

  async function updateUser(id, payload) {
    saving.value = true
    error.value = null
    try {
      const user = await usersRepository.update(id, payload)
      users.value = users.value.map((entry) => (entry.id === user.id ? user : entry))
      return user
    } catch {
      error.value = 'saveError'
      return null
    } finally {
      saving.value = false
    }
  }

  async function removeUser(id) {
    saving.value = true
    error.value = null
    try {
      await usersRepository.remove(id)
      users.value = users.value.filter((entry) => entry.id !== Number(id))
      return true
    } catch {
      error.value = 'deleteError'
      return false
    } finally {
      saving.value = false
    }
  }

  return {
    users,
    sortedUsers,
    loaded,
    loading,
    saving,
    error,
    isEmpty,
    load,
    createUser,
    updateUser,
    removeUser
  }
})
