import { describe, expect, it } from 'vitest'
import {
  BACKUP_COLLECTIONS,
  BACKUP_VERSION,
  backupCounts,
  backupFileName,
  parseBackup
} from '../helpers/backup.js'

function snapshot(overrides = {}) {
  return {
    app: 'finanzes',
    version: BACKUP_VERSION,
    exportedAt: '2026-11-27T10:00:00.000Z',
    users: [{ id: 1, name: 'Ada' }],
    accounts: [{ id: 1, name: 'Checking' }, { id: 2, name: 'Savings' }],
    transactions: [],
    balances: [],
    scheduledTransactions: [],
    ...overrides
  }
}

describe('parseBackup', () => {
  it('accepts a Finanzes snapshot with every collection', () => {
    const result = parseBackup(JSON.stringify(snapshot()))

    expect(result.error).toBeUndefined()
    expect(result.data.app).toBe('finanzes')
    expect(backupCounts(result.data)).toEqual({
      users: 1,
      accounts: 2,
      transactions: 0,
      balances: 0,
      scheduledTransactions: 0
    })
  })

  it('rejects invalid JSON, other apps and newer versions', () => {
    expect(parseBackup('{not json').error).toBe('invalid-json')
    expect(parseBackup(JSON.stringify({ ...snapshot(), app: 'daily-task-report' })).error).toBe(
      'wrong-app'
    )
    expect(parseBackup(JSON.stringify(snapshot({ version: BACKUP_VERSION + 1 }))).error).toBe(
      'newer-version'
    )
  })

  it('rejects a snapshot missing a collection', () => {
    const data = snapshot()
    delete data.scheduledTransactions
    expect(parseBackup(JSON.stringify(data)).error).toBe('invalid-format')
    expect(parseBackup('[]').error).toBe('invalid-format')
  })

  it('covers every persisted collection', () => {
    expect(BACKUP_COLLECTIONS).toEqual([
      'users',
      'accounts',
      'transactions',
      'balances',
      'scheduledTransactions'
    ])
  })
})

describe('backupFileName', () => {
  it('uses the local export date', () => {
    expect(backupFileName(new Date(2026, 10, 27))).toBe('finanzes-backup-2026-11-27.json')
  })
})
