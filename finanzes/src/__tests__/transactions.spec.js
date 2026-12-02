import { describe, expect, it } from 'vitest'
import {
  createTransactionDraft,
  filterTransactions,
  normalizeTransaction,
  sortTransactionsDesc,
  transactionDeltas,
  transferDestinationAmount,
  validateTransaction
} from '../helpers/transactions.js'

describe('transaction normalization', () => {
  it('normalizes amounts and keeps the type-specific account fields', () => {
    const transaction = normalizeTransaction({
      type: 'debit',
      amount: '1.234,56',
      date: '2026-02-03',
      description: '  Rent  ',
      accountId: '4'
    })

    expect(transaction.amount).toBe(1234.56)
    expect(transaction.description).toBe('Rent')
    expect(transaction.accountId).toBe(4)
    expect(transaction.originAccountId).toBeUndefined()
  })

  it('keeps both accounts for transfers and drops the single account', () => {
    const transaction = normalizeTransaction({
      type: 'transfer',
      amount: 50,
      originAccountId: '1',
      destinationAccountId: '2',
      accountId: 9,
      description: 'Move'
    })

    expect(transaction.accountId).toBeUndefined()
    expect(transaction.originAccountId).toBe(1)
    expect(transaction.destinationAccountId).toBe(2)
  })

  it('keeps the exchange rate of cross-currency transfers', () => {
    const transaction = normalizeTransaction({
      type: 'transfer',
      amount: 10,
      originAccountId: 1,
      destinationAccountId: 2,
      exchangeRate: '1250,5'
    })

    expect(transaction.exchangeRate).toBe(1250.5)
    expect(transferDestinationAmount(transaction)).toBe(12505)
    expect(transactionDeltas(transaction)).toEqual([
      { accountId: 1, delta: -10 },
      { accountId: 2, delta: 12505 }
    ])
  })

  it('defaults the exchange rate to 1:1 when it is missing', () => {
    const transaction = normalizeTransaction({
      type: 'transfer',
      amount: 40,
      originAccountId: 1,
      destinationAccountId: 2
    })

    expect(transaction.exchangeRate).toBe(1)
    expect(transactionDeltas(transaction)).toEqual([
      { accountId: 1, delta: -40 },
      { accountId: 2, delta: 40 }
    ])
  })

  it('builds a draft with today as the default date', () => {
    const draft = createTransactionDraft({ type: 'credit', accountId: 3, registeredBy: 1 })
    expect(draft.type).toBe('credit')
    expect(draft.accountId).toBe(3)
    expect(draft.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('transaction validation', () => {
  it('requires amount, date, description and a compatible account', () => {
    expect(validateTransaction({ type: 'debit', amount: 0, description: '' })).toEqual({
      amount: true,
      date: true,
      description: true,
      accountId: true
    })
  })

  it('rejects a transfer to the same account', () => {
    const errors = validateTransaction(
      normalizeTransaction({
        type: 'transfer',
        amount: 10,
        date: '2026-01-01',
        description: 'Self',
        originAccountId: 1,
        destinationAccountId: 1
      })
    )
    expect(errors.destinationAccountId).toBe(true)
  })

  it('accepts a complete transaction', () => {
    const transaction = normalizeTransaction({
      type: 'credit',
      amount: 10,
      date: '2026-01-01',
      description: 'Salary',
      accountId: 1
    })
    expect(validateTransaction(transaction)).toEqual({})
  })
})

describe('transaction queries', () => {
  const list = [
    { id: 1, type: 'credit', amount: 100, date: '2026-01-01', accountId: 1, description: 'Salary', reference: 'ACME' },
    { id: 2, type: 'debit', amount: 20, date: '2026-01-05', accountId: 1, description: 'Groceries' },
    { id: 3, type: 'transfer', amount: 30, date: '2026-01-03', originAccountId: 1, destinationAccountId: 2, description: 'Savings' }
  ]

  it('filters by account, including transfers on either side', () => {
    expect(filterTransactions(list, { accountId: 2 }).map((entry) => entry.id)).toEqual([3])
    expect(filterTransactions(list, { accountId: 1 })).toHaveLength(3)
  })

  it('filters by type, text and inclusive date range', () => {
    expect(filterTransactions(list, { type: 'debit' }).map((entry) => entry.id)).toEqual([2])
    expect(filterTransactions(list, { search: 'acme' }).map((entry) => entry.id)).toEqual([1])
    expect(filterTransactions(list, { from: '2026-01-03', to: '2026-01-05' }).map((entry) => entry.id)).toEqual([2, 3])
  })

  it('sorts newest first with id as the tiebreaker', () => {
    expect(sortTransactionsDesc(list).map((entry) => entry.id)).toEqual([2, 3, 1])
  })
})
