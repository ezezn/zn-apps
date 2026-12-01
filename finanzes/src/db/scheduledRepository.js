import { db } from './database.js'
import { normalizeScheduled } from '../helpers/scheduled.js'

export const scheduledRepository = {
  async list() {
    return db.scheduledTransactions.toArray()
  },

  async create(payload) {
    const scheduled = normalizeScheduled(payload)
    const id = await db.scheduledTransactions.add(scheduled)
    return { ...scheduled, id }
  },

  async update(id, payload) {
    const scheduled = normalizeScheduled(payload)
    await db.scheduledTransactions.update(Number(id), scheduled)
    return { ...scheduled, id: Number(id) }
  },

  /** Registered payments stay in the transactions table. */
  async remove(id) {
    await db.scheduledTransactions.delete(Number(id))
  }
}
