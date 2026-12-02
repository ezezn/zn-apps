import { describe, expect, it } from 'vitest'
import {
  accountBalanceSeries,
  balanceFor,
  balanceTotalsByCurrency,
  buildDailyBalances,
  summarizeTransactions,
  transactionBalances
} from '../helpers/balances.js'
import { transactionDeltas } from '../helpers/transactions.js'

const credit = (overrides = {}) => ({
  id: 1,
  type: 'credit',
  amount: 100,
  date: '2026-01-01',
  accountId: 1,
  ...overrides
})

const debit = (overrides = {}) => ({
  id: 2,
  type: 'debit',
  amount: 40,
  date: '2026-01-02',
  accountId: 1,
  ...overrides
})

const transfer = (overrides = {}) => ({
  id: 3,
  type: 'transfer',
  amount: 30,
  date: '2026-01-02',
  originAccountId: 1,
  destinationAccountId: 2,
  ...overrides
})

describe('transaction deltas', () => {
  it('subtracts debits, adds credits and moves transfers between accounts', () => {
    expect(transactionDeltas(credit())).toEqual([{ accountId: 1, delta: 100 }])
    expect(transactionDeltas(debit())).toEqual([{ accountId: 1, delta: -40 }])
    expect(transactionDeltas(transfer())).toEqual([
      { accountId: 1, delta: -30 },
      { accountId: 2, delta: 30 }
    ])
  })
})

describe('daily balances', () => {
  it('propagates balances chronologically with one row per movement date', () => {
    const rows = buildDailyBalances([debit(), credit(), credit({ id: 4, accountId: 2, amount: 50 })])

    expect(rows).toEqual([
      { accountId: 1, date: '2026-01-01', balance: 100 },
      { accountId: 1, date: '2026-01-02', balance: 60 },
      { accountId: 2, date: '2026-01-01', balance: 50 }
    ])
    expect(balanceFor(rows, 1)).toBe(60)
    expect(balanceFor(rows, 2)).toBe(50)
  })

  it('can be restricted to a set of accounts', () => {
    const rows = buildDailyBalances([credit(), credit({ id: 5, accountId: 2, amount: 70 })], [2])
    expect(rows).toHaveLength(1)
    expect(rows[0].accountId).toBe(2)
  })

  it('credits the destination with the converted amount of a cross-currency transfer', () => {
    const rows = buildDailyBalances([
      credit({ amount: 100, accountId: 1 }),
      transfer({ amount: 30, exchangeRate: 1000, date: '2026-01-02' })
    ])

    expect(balanceFor(rows, 1)).toBe(70)
    expect(balanceFor(rows, 2)).toBe(30000)
  })

  it('sums several movements on the same day into one row', () => {
    const rows = buildDailyBalances([credit({ amount: 10 }), credit({ id: 9, amount: 15 })])
    expect(rows).toEqual([{ accountId: 1, date: '2026-01-01', balance: 25 }])
  })
})

describe('running balance per transaction', () => {
  it('leaves the account balance after each movement in chronological order', () => {
    const balances = transactionBalances(
      [debit({ date: '2026-01-05' }), credit(), transfer({ date: '2026-01-03' })],
      1
    )

    expect([...balances]).toEqual([
      [1, 100],
      [3, 70],
      [2, 30]
    ])
  })

  it('ignores movements of other accounts and returns nothing without an account', () => {
    expect(transactionBalances([credit({ accountId: 2 })], 1).size).toBe(0)
    expect(transactionBalances([credit()], null).size).toBe(0)
  })
})

describe('general totals by currency', () => {
  const accounts = [
    { id: 1, currency: null, isReserve: false },
    { id: 2, currency: 'USD', isReserve: true },
    { id: 3, currency: 'EUR', isReserve: false }
  ]
  const balances = { 1: 100, 2: 20, 3: 50 }

  it('groups balances in the account currency with the default first', () => {
    expect(balanceTotalsByCurrency(accounts, (id) => balances[id], 'USD')).toEqual([
      { currency: 'USD', total: 120, reserve: 20, available: 100, count: 2 },
      { currency: 'EUR', total: 50, reserve: 0, available: 50, count: 1 }
    ])
  })

  it('returns an empty group in the default currency without accounts', () => {
    expect(balanceTotalsByCurrency([], () => 0, 'USD')).toEqual([
      { currency: 'USD', total: 0, reserve: 0, available: 0, count: 0 }
    ])
  })
})

describe('summary aggregation', () => {
  it('computes income/expenses/total and ignores transfers in income and expenses', () => {
    const summary = summarizeTransactions([credit(), debit(), transfer()])

    expect(summary.income).toBe(100)
    expect(summary.expenses).toBe(40)
    expect(summary.net).toBe(60)
    expect(summary.total).toBe(60)
    expect(summary.balanceByAccount).toEqual({ 1: 30, 2: 30 })
    expect(summary.series).toEqual([
      { date: '2026-01-01', value: 100 },
      { date: '2026-01-02', value: 60 }
    ])
  })

  it('limits income and expenses to the given range', () => {
    const summary = summarizeTransactions([credit(), debit()], {
      from: '2026-01-02',
      to: '2026-01-31'
    })
    expect(summary.income).toBe(0)
    expect(summary.expenses).toBe(40)
  })
})

describe('account balance series', () => {
  it('fills the days without movements and keeps the running balance', () => {
    const rows = buildDailyBalances([credit(), debit()])
    const series = accountBalanceSeries(rows, 1, { days: 3, end: '2026-01-03' })
    expect(series.map((point) => point.value)).toEqual([100, 60, 60])
  })
})
