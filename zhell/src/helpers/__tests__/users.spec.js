import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import {
  canCreateCollections,
  canEditCollectionDefinition,
  canManageUsers,
  isLastAdmin,
  normalizeRole,
  normalizeUser,
  normalizeUsers
} from '../users.js'
import { canEditCollection, canViewCollection } from '../permissions.js'
import { useSessionStore } from '../../stores/session.js'

describe('users helpers', () => {
  it('normaliza usuarios y roles con valores por defecto', () => {
    expect(normalizeRole('admin')).toBe('admin')
    expect(normalizeRole('creator')).toBe('creator')
    expect(normalizeRole('desconocido')).toBe('user')
    expect(normalizeRole(undefined, 'admin')).toBe('admin')

    expect(normalizeUser({ id: 'ana', name: 'Ana', role: 'creator' })).toEqual({
      id: 'ana',
      name: 'Ana',
      role: 'creator'
    })
    expect(normalizeUser({ id: 'local' }, 'admin')).toEqual({
      id: 'local',
      name: 'local',
      role: 'admin'
    })
    expect(normalizeUsers([
      { id: 'ana', role: 'creator' },
      { id: 'ana', role: 'user' },
      { id: '', name: 'Vacío' }
    ])).toEqual([
      { id: 'ana', name: 'ana', role: 'creator' },
      { id: 'local', name: 'Vacío', role: 'user' }
    ])
  })

  it('define las capacidades de cada rol', () => {
    expect(canManageUsers({ role: 'admin' })).toBe(true)
    expect(canManageUsers({ role: 'creator' })).toBe(false)
    expect(canManageUsers({ role: 'user' })).toBe(false)

    expect(canCreateCollections({ role: 'admin' })).toBe(true)
    expect(canCreateCollections({ role: 'creator' })).toBe(true)
    expect(canCreateCollections({ role: 'user' })).toBe(false)

    expect(canEditCollectionDefinition({ role: 'admin' })).toBe(true)
    expect(canEditCollectionDefinition({ role: 'creator' })).toBe(true)
    expect(canEditCollectionDefinition({ role: 'user' })).toBe(false)

    expect(isLastAdmin([{ id: 'a', role: 'admin' }, { id: 'b', role: 'user' }], 'a')).toBe(true)
    expect(isLastAdmin([{ id: 'a', role: 'admin' }, { id: 'b', role: 'admin' }], 'a')).toBe(false)
  })

  it('el rol user no puede editar colecciones aunque el permiso de edición sea público', () => {
    const collection = {
      createdBy: 'alice',
      permissions: {
        view: { scope: 'public', users: [] },
        edit: { scope: 'public', users: [] }
      }
    }
    expect(canViewCollection(collection, { id: 'bob', role: 'user' })).toBe(true)
    expect(canEditCollection(collection, { id: 'bob', role: 'user' })).toBe(false)
    expect(canEditCollection(collection, { id: 'bob', role: 'creator' })).toBe(true)
  })
})

describe('session store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('arranca con un administrador por defecto', () => {
    const session = useSessionStore()
    expect(session.user.role).toBe('admin')
    expect(session.isAdmin).toBe(true)
    expect(session.canCreateCollections).toBe(true)
  })

  it('sólo un administrador puede crear, editar y eliminar usuarios', () => {
    const session = useSessionStore()
    session.setUser({ id: 'ana', name: 'Ana', role: 'creator' })

    expect(session.isAdmin).toBe(false)
    expect(session.createUser({ id: 'bob', role: 'user' })).toEqual({ ok: false, error: 'users.forbidden' })

    session.setUser({ id: 'local' })
    expect(session.isAdmin).toBe(true)

    const created = session.createUser({ id: 'bob', name: 'Bob', role: 'creator' })
    expect(created.ok).toBe(true)
    expect(session.users.some((item) => item.id === 'bob')).toBe(true)
    expect(session.createUser({ id: 'bob' })).toEqual({ ok: false, error: 'errors.taken' })

    expect(session.removeUser('local')).toEqual({ ok: false, error: 'users.lastAdmin' })
    expect(session.updateUser('bob', { role: 'admin' }).user.role).toBe('admin')
    expect(session.removeUser('bob').ok).toBe(true)
    expect(session.users.some((item) => item.id === 'bob')).toBe(false)
  })
})
