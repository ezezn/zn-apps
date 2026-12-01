import Dexie from 'dexie'

/**
 * Local-only storage: financial data never leaves the device. Evolve the
 * schema with a new `version(n).upgrade()` instead of editing version 1.
 */
export const db = new Dexie('finanzes')

db.version(1).stores({
  users: '++id, name, email',
  accounts: '++id, name, type, ownerId, parentId, isReserve',
  transactions: '++id, date, type, accountId, originAccountId, destinationAccountId, registeredBy',
  // Internal support collection: daily balance per account.
  balances: '++id, accountId, date, [accountId+date]',
  scheduledTransactions: '++id, dueDate, status, frequency, ownerId, accountId'
})
