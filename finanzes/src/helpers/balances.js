import { roundMoney } from './money.js'
import { accountCurrency } from './accounts.js'
import { DEFAULT_CURRENCY } from './currencies.js'
import { lastNDates, todayISO } from './dates.js'
import { TRANSACTION_TYPES, transactionAccountIds, transactionDeltas } from './transactions.js'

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

/**
 * Running balance of one account after each of its movements, keyed by
 * transaction id. Chronological by date and id, so a grid can show the balance
 * a transaction leaves behind.
 */
export function transactionBalances(transactions = [], accountId) {
  const id = Number(accountId)
  const balances = new Map()
  if (!Number.isFinite(id) || id <= 0) return balances

  const ordered = transactions
    .filter((transaction) => transactionAccountIds(transaction).includes(id))
    .sort(
      (a, b) =>
        String(a.date || '').localeCompare(String(b.date || ''))
        || Number(a.id || 0) - Number(b.id || 0)
    )

  let balance = 0
  for (const transaction of ordered) {
    const delta = transactionDeltas(transaction).find((entry) => entry.accountId === id)?.delta || 0
    balance = roundMoney(balance + delta)
    balances.set(transaction.id, balance)
  }

  return balances
}

/**
 * General balances grouped by the currency the accounts use. There is no
 * conversion: each group adds the balances of accounts in that currency, and
 * the default currency always comes first.
 */
export function balanceTotalsByCurrency(
  accounts = [],
  ownBalance = () => 0,
  defaultCurrency = DEFAULT_CURRENCY
) {
  const groups = new Map()
  const emptyGroup = (currency) => ({ currency, total: 0, reserve: 0, available: 0, count: 0 })

  for (const account of accounts) {
    const currency = accountCurrency(account, defaultCurrency)
    if (!groups.has(currency)) groups.set(currency, emptyGroup(currency))
    const group = groups.get(currency)
    const balance = Number(ownBalance(account.id)) || 0
    group.total = roundMoney(group.total + balance)
    group.count += 1
    if (account.isReserve) group.reserve = roundMoney(group.reserve + balance)
  }

  if (groups.size === 0) groups.set(defaultCurrency, emptyGroup(defaultCurrency))

  const list = [...groups.values()]
  for (const group of list) group.available = roundMoney(group.total - group.reserve)
  return list.sort((a, b) => {
    if (a.currency === defaultCurrency) return -1
    if (b.currency === defaultCurrency) return 1
    return a.currency.localeCompare(b.currency)
  })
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
