import { roundMoney } from './money.js'
import { lastNDates, todayISO } from './dates.js'
import { TRANSACTION_TYPES, transactionDeltas } from './transactions.js'

/**
 * Chronological propagation of daily balances per account. One row per date
 * with movement, carrying the running balance; dates without movements are
 * implied by the previous row.
 */
export function buildDailyBalances(transactions = [], accountIds = null) {
  const filterIds = accountIds ? new Set(accountIds.map(Number)) : null
  const datesByAccount = new Map()

  for (const transaction of transactions) {
    for (const { accountId, delta } of transactionDeltas(transaction)) {
      if (!accountId) continue
      if (filterIds && !filterIds.has(accountId)) continue
      if (!datesByAccount.has(accountId)) datesByAccount.set(accountId, new Map())
      const dayMap = datesByAccount.get(accountId)
      dayMap.set(transaction.date, roundMoney((dayMap.get(transaction.date) || 0) + delta))
    }
  }

  const rows = []
  for (const [accountId, dayMap] of datesByAccount) {
    let balance = 0
    for (const date of [...dayMap.keys()].sort()) {
      balance = roundMoney(balance + dayMap.get(date))
      rows.push({ accountId, date, balance })
    }
  }

  return rows.sort((a, b) => a.accountId - b.accountId || a.date.localeCompare(b.date))
}

/** Latest row per account, keyed by numeric account id. */
export function latestBalances(rows = []) {
  const latest = new Map()
  for (const row of rows) {
    const current = latest.get(row.accountId)
    if (!current || row.date >= current.date) latest.set(row.accountId, row)
  }
  return latest
}

export function balanceFor(rows = [], accountId) {
  return latestBalances(rows).get(Number(accountId))?.balance || 0
}

export function emptySummary() {
  return { income: 0, expenses: 0, net: 0, total: 0, balanceByAccount: {}, series: [] }
}

/**
 * Dashboard aggregation: income/expenses inside `from..to`, current totals per
 * account and the cumulative series up to `to`. Transfers cancel out, so they
 * never inflate income or expenses.
 */
export function summarizeTransactions(transactions = [], { accountIds = null, from = null, to = null } = {}) {
  const filterIds = accountIds ? new Set(accountIds.map(Number)) : null
  const totals = new Map()
  const byDate = new Map()
  let income = 0
  let expenses = 0

  const inRange = (date) => (!from || date >= from) && (!to || date <= to)

  for (const transaction of transactions) {
    const transfer = transaction.type === TRANSACTION_TYPES.TRANSFER

    for (const { accountId, delta } of transactionDeltas(transaction)) {
      if (!accountId) continue
      if (filterIds && !filterIds.has(accountId)) continue
      totals.set(accountId, roundMoney((totals.get(accountId) || 0) + delta))
      if (!to || transaction.date <= to) {
        byDate.set(transaction.date, roundMoney((byDate.get(transaction.date) || 0) + delta))
      }
    }

    if (!transfer && inRange(transaction.date)) {
      if (transaction.type === TRANSACTION_TYPES.CREDIT) income = roundMoney(income + transaction.amount)
      else expenses = roundMoney(expenses + transaction.amount)
    }
  }

  let running = 0
  const series = [...byDate.keys()]
    .sort()
    .map((date) => {
      running = roundMoney(running + byDate.get(date))
      return { date, value: running }
    })

  const balanceByAccount = {}
  for (const [accountId, balance] of totals) balanceByAccount[accountId] = roundMoney(balance)

  return {
    income,
    expenses,
    net: roundMoney(income - expenses),
    total: roundMoney([...totals.values()].reduce((sum, value) => sum + value, 0)),
    balanceByAccount,
    series
  }
}

/** Daily balance series for one account, filling the days without movements. */
export function accountBalanceSeries(rows = [], accountId, { days = 30, end = todayISO() } = {}) {
  const id = Number(accountId)
  const accountRows = rows
    .filter((row) => Number(row.accountId) === id)
    .sort((a, b) => a.date.localeCompare(b.date))

  return lastNDates(days, end).map((date) => {
    let value = 0
    for (const row of accountRows) {
      if (row.date > date) break
      value = row.balance
    }
    return { date, value }
  })
}
