import { describe, it, expect } from 'vitest'
import {
  DATA_ACTIONS,
  canEditCollection,
  canUseData,
  canViewCollection,
  createPermissions,
  dataPermissions,
  normalizePermissions,
  normalizeRule
} from '../permissions.js'

const owner = { id: 'alice', name: 'Alice' }
const other = { id: 'bob', name: 'Bob' }

function collectionWith(permissions) {
  return { createdBy: 'alice', permissions: normalizePermissions(permissions) }
}

describe('permissions', () => {
  it('otorga los permisos por defecto según su alcance', () => {
    const collection = collectionWith(createPermissions())

    expect(canViewCollection(collection, other)).toBe(true)
    expect(canUseData(collection, 'read', other)).toBe(true)
    expect(canEditCollection(collection, other)).toBe(false)
    expect(canUseData(collection, 'create', other)).toBe(false)
    expect(canUseData(collection, 'update', other)).toBe(false)
    expect(canUseData(collection, 'delete', other)).toBe(false)
  })

  it('el creador siempre conserva todos los permisos', () => {
    const collection = collectionWith({
      view: { scope: 'owner' },
      edit: { scope: 'owner' },
      data: {
        read: { scope: 'owner' },
        create: { scope: 'owner' },
        update: { scope: 'owner' },
        delete: { scope: 'owner' }
      }
    })

    expect(canViewCollection(collection, owner)).toBe(true)
    expect(canEditCollection(collection, owner)).toBe(true)
    for (const action of DATA_ACTIONS) {
      expect(canUseData(collection, action, owner)).toBe(true)
    }
  })

  it('aplica listas de usuarios en alcance restringido y limpia duplicados', () => {
    const collection = collectionWith({
      edit: { scope: 'restricted', users: ['bob', 'bob', '', 'carol'] },
      data: { delete: { scope: 'restricted', users: ['bob'] } }
    })

    expect(collection.permissions.edit.users).toEqual(['bob', 'carol'])
    expect(canEditCollection(collection, other)).toBe(true)
    expect(canEditCollection(collection, { id: 'carol' })).toBe(true)
    expect(canEditCollection(collection, { id: 'dave' })).toBe(false)
    expect(canUseData(collection, 'delete', other)).toBe(true)
    expect(canUseData(collection, 'delete', { id: 'carol' })).toBe(false)
  })

  it('devuelve reglas normalizadas y rechaza acciones desconocidas', () => {
    expect(normalizeRule({ scope: 'restricted', users: ['bob'] }, 'public')).toEqual({
      scope: 'restricted',
      users: ['bob']
    })
    expect(normalizeRule({ scope: 'otro' }, 'public')).toEqual({ scope: 'public', users: [] })

    const collection = collectionWith(createPermissions())
    expect(canUseData(collection, 'unknown', owner)).toBe(false)
    expect(canViewCollection(null, owner)).toBe(false)
    expect(canViewCollection(collection, { id: '' })).toBe(false)
    expect(dataPermissions(collection.permissions).map((item) => item.action)).toEqual(DATA_ACTIONS)
  })
})
