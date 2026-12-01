import { db } from './database.js'

export const balancesRepository = {
  async list() {
    return db.balances.toArray()
  },

  /**
   * Replaces the daily rows of the given accounts in one transaction. The
   * worker computes the rows; this method never mixes accounts partially.
   */
  async replaceForAccounts(accountIds = [], rows = []) {
    const ids = [...new Set(accountIds.map(Number).filter(Number.isFinite))]
    if (ids.length === 0) return

    const cleanRows = rows
      .filter((row) => ids.includes(Number(row.accountId)))
      .map((row) => ({
        accountId: Number(row.accountId),
        date: row.date,
        balance: Number(row.balance) || 0
      }))

    await db.transaction('rw', db.balances, async () => {
      await db.balances.where('accountId').anyOf(ids).delete()
      if (cleanRows.length > 0) await db.balances.bulkAdd(cleanRows)
    })
  }
}
