import { toISODate } from './dates.js'

export const BACKUP_APP = 'finanzes'
export const BACKUP_VERSION = 1
export const BACKUP_COLLECTIONS = [
  'users',
  'accounts',
  'transactions',
  'balances',
  'scheduledTransactions'
]

/** `finanzes-backup-2026-11-27.json` */
export function backupFileName(date = new Date()) {
  return `finanzes-backup-${toISODate(date)}.json`
}

/**
 * Parses and validates a backup file. Returns `{ data }` or `{ error }` so the
 * UI can explain the problem without throwing inside an event handler.
 */
export function parseBackup(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return { error: 'invalid-json' }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { error: 'invalid-format' }
  }
  if (parsed.app !== BACKUP_APP) return { error: 'wrong-app' }
  if (Number(parsed.version) > BACKUP_VERSION) return { error: 'newer-version' }

  for (const collection of BACKUP_COLLECTIONS) {
    if (!Array.isArray(parsed[collection])) return { error: 'invalid-format' }
  }

  return { data: parsed }
}

/** Total records in an exported snapshot, for messages. */
export function backupCounts(data = {}) {
  return BACKUP_COLLECTIONS.reduce((counts, collection) => {
    counts[collection] = Array.isArray(data[collection]) ? data[collection].length : 0
    return counts
  }, {})
}
