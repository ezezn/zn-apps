import { buildDailyBalances, summarizeTransactions } from './balances.js'

/**
 * The same pure functions back the worker and the main-thread fallback, so
 * tests and browsers without `Worker` get identical results.
 */
export function computeFinanceTask(type, payload = {}) {
  const transactions = Array.isArray(payload.transactions) ? payload.transactions : []

  if (type === 'recalculate') {
    return { balances: buildDailyBalances(transactions, payload.accountIds || null) }
  }

  if (type === 'summary') {
    return summarizeTransactions(transactions, {
      accountIds: payload.accountIds || null,
      from: payload.from || null,
      to: payload.to || null
    })
  }

  throw new Error(`Unknown finance task: ${type}`)
}
