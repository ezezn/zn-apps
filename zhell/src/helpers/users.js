/**
 * Usuarios y roles de Zhell.
 *
 * - `admin`: inicial por defecto. Gestiona usuarios (crear, editar, eliminar)
 *   y también puede crear colecciones.
 * - `creator`: puede crear colecciones y usar las que sus permisos permitan.
 * - `user`: sólo puede usar colecciones cuyos permisos lo permitan.
 *
 * Los permisos de cada colección (`helpers/permissions.js`) siguen decidiendo
 * el acceso concreto a cada colección y a sus datos.
 */

export const USER_ROLES = Object.freeze(['admin', 'creator', 'user'])
export const DEFAULT_USER_ROLE = 'admin'
export const DEFAULT_USER_ID = 'local'
export const DEFAULT_USER_NAME = 'Usuario local'

export function normalizeRole(role, fallback = 'user') {
  return USER_ROLES.includes(role) ? role : fallback
}

export function normalizeUser(raw, fallbackRole = 'user') {
  const id = String(raw?.id ?? '').trim() || DEFAULT_USER_ID
  const name = String(raw?.name ?? '').trim() || id
  return {
    id,
    name,
    role: normalizeRole(raw?.role, fallbackRole)
  }
}

/** Normaliza una lista de usuarios descartando ids vacíos o repetidos. */
export function normalizeUsers(list, fallbackRole = 'user') {
  if (!Array.isArray(list)) return []
  const seen = new Set()
  const result = []
  for (const item of list) {
    const user = normalizeUser(item, fallbackRole)
    if (seen.has(user.id)) continue
    seen.add(user.id)
    result.push(user)
  }
  return result
}

export function initialUser(raw = {}) {
  return normalizeUser(
    { id: raw?.id ?? DEFAULT_USER_ID, name: raw?.name ?? DEFAULT_USER_NAME, role: raw?.role },
    DEFAULT_USER_ROLE
  )
}

/** Sólo un administrador puede crear y gestionar usuarios. */
export function canManageUsers(user) {
  return user?.role === 'admin'
}

/** Administradores y creadores pueden crear colecciones. */
export function canCreateCollections(user) {
  return user?.role === 'admin' || user?.role === 'creator'
}

/** El rol `user` no puede editar definiciones de colecciones. */
export function canEditCollectionDefinition(user) {
  return user?.role !== 'user'
}

export function isLastAdmin(users, userId) {
  const admins = (users ?? []).filter((item) => item.role === 'admin')
  return admins.length <= 1 && admins.some((item) => item.id === userId)
}
