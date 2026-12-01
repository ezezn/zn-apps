import { db } from './database.js'
import { normalizeUser } from '../helpers/users.js'
import { normalizeAccount } from '../helpers/accounts.js'
import { normalizeTransaction } from '../helpers/transactions.js'
import { normalizeScheduled } from '../helpers/scheduled.js'
import { roundMoney } from '../helpers/money.js'
import { BACKUP_APP, BACKUP_COLLECTIONS, BACKUP_VERSION, backupCounts } from '../helpers/backup.js'

/** Keeps the explicit id so cross-collection references stay valid. */
function withId(normalized, raw) {
  const id = Number(raw?.id)
  return Number.isFinite(id) && id > 0 ? { ...normalized, id } : normalized
}

function normalizeBalance(row = {}) {
  return {
    accountId: Number(row.accountId),
    date: String(row.date ?? ''),
    balance: roundMoney(row.balance)
  }
}

/**
 * Full local snapshot. All-or-nothing restore: the backup replaces every
 * collection inside one transaction, preserving ids and references.
 * Passwords travel only as their PBKDF2 hash, never in clear text.
 */
export const backupRepository = {
  async exportAll() {
    const [users, accounts, transactions, balances, scheduledTransactions] = await Promise.all([
      db.users.toArray(),
      db.accounts.toArray(),
      db.transactions.toArray(),
      db.balances.toArray(),
      db.scheduledTransactions.toArray()
    ])

    return {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      users,
      accounts,
      transactions,
      balances,
      scheduledTransactions
    }
  },

  async restoreAll(data = {}) {
    const users = (data.users || []).map((entry) => withId(normalizeUser(entry), entry))
    const accounts = (data.accounts || []).map((entry) => withId(normalizeAccount(entry), entry))
    const transactions = (data.transactions || []).map((entry) =>
      withId(normalizeTransaction(entry), entry)
    )
    const balances = (data.balances || [])
      .map(normalizeBalance)
      .filter((row) => Number.isFinite(row.accountId) && row.date)
    const scheduledTransactions = (data.scheduledTransactions || []).map((entry) =>
      withId(normalizeScheduled(entry), entry)
    )

    await db.transaction(
      'rw',
      db.users,
      db.accounts,
      db.transactions,
      db.balances,
      db.scheduledTransactions,
      async () => {
        for (const collection of BACKUP_COLLECTIONS) await db[collection].clear()
        if (users.length > 0) await db.users.bulkAdd(users)
        if (accounts.length > 0) await db.accounts.bulkAdd(accounts)
        if (transactions.length > 0) await db.transactions.bulkAdd(transactions)
        if (balances.length > 0) await db.balances.bulkAdd(balances)
        if (scheduledTransactions.length > 0) {
          await db.scheduledTransactions.bulkAdd(scheduledTransactions)
        }
      }
    )

    return backupCounts({ users, accounts, transactions, balances, scheduledTransactions })
  }
}
