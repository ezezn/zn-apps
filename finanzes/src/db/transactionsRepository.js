import { db } from './database.js'
import { normalizeTransaction } from '../helpers/transactions.js'

export const transactionsRepository = {
  async list() {
    return db.transactions.toArray()
  },

  async create(payload) {
    const transaction = normalizeTransaction(payload)
    const id = await db.transactions.add(transaction)
    return { ...transaction, id }
  },

  async update(id, payload) {
    const transaction = normalizeTransaction(payload)
    await db.transactions.update(Number(id), transaction)
    return { ...transaction, id: Number(id) }
  },

  async remove(id) {
    await db.transactions.delete(Number(id))
  }
}
