import { db } from './database.js'
import { normalizeUser } from '../helpers/users.js'
import { createPasswordRecord } from '../helpers/passwords.js'

/**
 * Passwords arrive in clear only from the dialogs; they are hashed here and
 * the clear value never reaches IndexedDB.
 */
export const usersRepository = {
  async list() {
    return db.users.toArray()
  },

  async create(payload) {
    const user = normalizeUser(payload)
    if (payload.password) Object.assign(user, await createPasswordRecord(payload.password))
    const id = await db.users.add(user)
    return { ...user, id }
  },

  async update(id, payload) {
    const userId = Number(id)
    const existing = await db.users.get(userId)
    const user = normalizeUser(payload)
    user.createdAt = existing?.createdAt || user.createdAt

    // A blank password keeps the stored hash; a new one replaces it.
    const password = String(payload.password ?? '')
    if (password) Object.assign(user, await createPasswordRecord(password))
    else if (existing?.passwordHash) {
      user.passwordHash = existing.passwordHash
      user.passwordSalt = existing.passwordSalt
      user.passwordIterations = existing.passwordIterations
      user.passwordAlgorithm = existing.passwordAlgorithm
    }

    await db.users.update(userId, user)
    return { ...user, id: userId }
  },

  /** Removing a user removes every collection owned by that user. */
  async remove(id) {
    const userId = Number(id)
    await db.transaction(
      'rw',
      db.users,
      db.accounts,
      db.transactions,
      db.balances,
      db.scheduledTransactions,
      async () => {
        const accountIds = (await db.accounts.where('ownerId').equals(userId).toArray()).map((account) => account.id)

        if (accountIds.length > 0) {
          await db.balances.where('accountId').anyOf(accountIds).delete()
        }

        await db.accounts.where('ownerId').equals(userId).delete()
        await db.transactions.where('registeredBy').equals(userId).delete()
        await db.scheduledTransactions.where('ownerId').equals(userId).delete()
        await db.users.delete(userId)
      }
    )
  }
}
