import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { settings } from '../i18n/index.js'
import {
  canCreateCollections as canCreateCollectionsFor,
  canManageUsers as canManageUsersFor,
  DEFAULT_USER_ID,
  DEFAULT_USER_ROLE,
  initialUser,
  isLastAdmin,
  normalizeRole,
  normalizeUser,
  normalizeUsers
} from '../helpers/users.js'

export { DEFAULT_USER_ID }

function readInitialState() {
  let list = normalizeUsers(settings.users, DEFAULT_USER_ROLE)
  if (list.length === 0) {
    list = [initialUser(settings.user ?? {})]
  }
  const activeId = String(settings.user?.id ?? '').trim()
  const active = list.find((item) => item.id === activeId) ?? list[0]
  return { list, active }
}

/**
 * Sesión de Zhell: usuarios locales con rol y usuario activo. Se persiste en
 * `settings.users` (lista) y `settings.user` (usuario activo). El id del
 * usuario activo es el que se usa para evaluar permisos y se guarda como
 * creador de documentos y colecciones.
 */
export const useSessionStore = defineStore('session', () => {
  const initial = readInitialState()
  const users = ref(initial.list)
  const user = ref(initial.active)

  const isAdmin = computed(() => canManageUsersFor(user.value))
  const canCreateCollections = computed(() => canCreateCollectionsFor(user.value))

  function persist() {
    settings.users = users.value.map((item) => ({ ...item }))
    settings.user = { ...user.value }
  }

  persist()

  function setUser(next) {
    const rawId = String(typeof next === 'string' ? next : next?.id ?? '').trim()
    if (!rawId) return null
    const existing = users.value.find((item) => item.id === rawId)
    const patch = typeof next === 'object' && next ? next : {}
    const normalized = existing
      ? normalizeUser({ ...existing, ...patch, id: rawId }, existing.role)
      : normalizeUser({ ...patch, id: rawId }, 'user')

    if (existing) {
      users.value = users.value.map((item) => (item.id === rawId ? normalized : item))
    } else {
      users.value = [...users.value, normalized]
    }
    user.value = normalized
    persist()
    return normalized
  }

  function createUser(input) {
    if (!isAdmin.value) return { ok: false, error: 'users.forbidden' }
    const id = String(input?.id ?? '').trim()
    if (!id) return { ok: false, error: 'errors.required' }
    if (users.value.some((item) => item.id === id)) return { ok: false, error: 'errors.taken' }
    const role = normalizeRole(input?.role, 'user')
    const created = normalizeUser({ id, name: input?.name, role }, role)
    users.value = [...users.value, created]
    persist()
    return { ok: true, user: created }
  }

  function updateUser(id, patch) {
    if (!isAdmin.value) return { ok: false, error: 'users.forbidden' }
    const existing = users.value.find((item) => item.id === id)
    if (!existing) return { ok: false, error: 'users.notFound' }
    const nextRole = normalizeRole(patch?.role ?? existing.role, existing.role)
    if (existing.role === 'admin' && nextRole !== 'admin' && isLastAdmin(users.value, id)) {
      return { ok: false, error: 'users.lastAdmin' }
    }
    const updated = normalizeUser({
      id: existing.id,
      name: patch?.name ?? existing.name,
      role: nextRole
    }, nextRole)
    users.value = users.value.map((item) => (item.id === id ? updated : item))
    if (user.value.id === id) user.value = updated
    persist()
    return { ok: true, user: updated }
  }

  function removeUser(id) {
    if (!isAdmin.value) return { ok: false, error: 'users.forbidden' }
    const existing = users.value.find((item) => item.id === id)
    if (!existing) return { ok: false, error: 'users.notFound' }
    if (isLastAdmin(users.value, id)) return { ok: false, error: 'users.lastAdmin' }
    users.value = users.value.filter((item) => item.id !== id)
    if (user.value.id === id) user.value = users.value[0]
    persist()
    return { ok: true }
  }

  return {
    user,
    users,
    isAdmin,
    canCreateCollections,
    setUser,
    createUser,
    updateUser,
    removeUser
  }
})
