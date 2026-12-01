import { db } from './database.js'
import { normalizeAccount } from '../helpers/accounts.js'

export const accountsRepository = {
  async list() {
    return db.accounts.toArray()
  },

  async create(payload) {
    const account = normalizeAccount(payload)
    const id = await db.accounts.add(account)
    return { ...account, id }
  },

  async update(id, payload) {
    const account = normalizeAccount(payload)
    await db.accounts.update(Number(id), account)
    return { ...account, id: Number(id) }
  },

  /**
   * An account with movements cannot be deleted: it throws `account-in-use`
   * so the UI can explain it without losing history.
   */
  async remove(id) {
    const accountId = Number(id)

    await db.transaction(
      'rw',
      db.accounts,
      db.transactions,
      db.balances,
      db.scheduledTransactions,
      async () => {
        const [asAccount, asOrigin, asDestination, scheduledAsAccount, scheduledAsDestination] = await Promise.all([
          db.transactions.where('accountId').equals(accountId).count(),
          db.transactions.where('originAccountId').equals(accountId).count(),
          db.transactions.where('destinationAccountId').equals(accountId).count(),
          db.scheduledTransactions.where('accountId').equals(accountId).count(),
          db.scheduledTransactions
            .filter((entry) => Number(entry.destinationAccountId) === accountId)
            .count()
        ])

        const inUse = asAccount + asOrigin + asDestination + scheduledAsAccount + scheduledAsDestination
        if (inUse > 0) throw new Error('account-in-use')

        // Secondary accounts survive as main accounts instead of dangling.
        await db.accounts.where('parentId').equals(accountId).modify({ parentId: null })
        await db.balances.where('accountId').equals(accountId).delete()
        await db.accounts.delete(accountId)
      }
    )
  }
}
