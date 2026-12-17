/**
 * Modelo de permisos de una colección.
 *
 * Reglas por alcance (`scope`):
 * - `public`: cualquier usuario con identidad.
 * - `restricted`: sólo los usuarios listados en `users` (además del creador).
 * - `owner`: sólo el creador de la colección.
 *
 * El creador siempre conserva todos los permisos. `editUsers` / `users` son
 * identificadores de usuario (el id del contexto actual, no el nombre visible).
 */

import { canEditCollectionDefinition } from './users.js'

export const PERMISSION_SCOPES = Object.freeze(['public', 'restricted', 'owner'])
export const DATA_ACTIONS = Object.freeze(['read', 'create', 'update', 'delete'])

function normalizeUsers(users) {
  if (!Array.isArray(users)) return []
  const seen = new Set()
  const result = []
  for (const item of users) {
    const id = String(item ?? '').trim()
    if (!id || seen.has(id)) continue
    seen.add(id)
    result.push(id)
  }
  return result
}

/** Normaliza una regla de permiso (`{ scope, users }`). */
export function normalizeRule(rule, fallbackScope = 'owner') {
  const scope = PERMISSION_SCOPES.includes(rule?.scope) ? rule.scope : fallbackScope
  return {
    scope,
    users: scope === 'restricted' ? normalizeUsers(rule?.users) : []
  }
}

export function createPermissions() {
  return {
    view: { scope: 'public', users: [] },
    edit: { scope: 'owner', users: [] },
    data: {
      read: { scope: 'public', users: [] },
      create: { scope: 'restricted', users: [] },
      update: { scope: 'restricted', users: [] },
      delete: { scope: 'restricted', users: [] }
    }
  }
}

export function normalizePermissions(raw) {
  const base = createPermissions()
  return {
    view: normalizeRule(raw?.view, base.view.scope),
    edit: normalizeRule(raw?.edit, base.edit.scope),
    data: {
      read: normalizeRule(raw?.data?.read, base.data.read.scope),
      create: normalizeRule(raw?.data?.create, base.data.create.scope),
      update: normalizeRule(raw?.data?.update, base.data.update.scope),
      delete: normalizeRule(raw?.data?.delete, base.data.delete.scope)
    }
  }
}

/** ¿El usuario satisface la regla, dado el creador de la colección? */
export function canAccessRule(rule, user, ownerId) {
  const userId = String(user?.id ?? '').trim()
  if (!userId) return false
  if (userId === ownerId) return true

  const normalized = normalizeRule(rule)
  if (normalized.scope === 'public') return true
  if (normalized.scope === 'restricted') return normalized.users.includes(userId)
  return false
}

function canAccessCollectionRule(collection, rule, user) {
  if (!collection) return false
  return canAccessRule(rule, user, collection.createdBy)
}

/** Visibilidad general: la colección aparece en el lanzador del usuario. */
export function canViewCollection(collection, user) {
  return canAccessCollectionRule(collection, collection?.permissions?.view, user)
}

/** Edición de la definición (spec) de la colección. El rol `user` nunca edita. */
export function canEditCollection(collection, user) {
  if (!canEditCollectionDefinition(user)) return false
  return canAccessCollectionRule(collection, collection?.permissions?.edit, user)
}

/** Permiso granular sobre los datos: `read` | `create` | `update` | `delete`. */
export function canUseData(collection, action, user) {
  if (!DATA_ACTIONS.includes(action)) return false
  return canAccessCollectionRule(collection, collection?.permissions?.data?.[action], user)
}

/** Reglas de datos que posee una colección (para el editor). */
export function dataPermissions(permissions) {
  const normalized = normalizePermissions(permissions)
  return DATA_ACTIONS.map((action) => ({
    action,
    rule: normalized.data[action]
  }))
}
