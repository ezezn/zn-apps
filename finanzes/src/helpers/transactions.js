import { roundMoney, toAmount } from './money.js'
import { todayISO } from './dates.js'

export const TRANSACTION_TYPES = {
  DEBIT: 'debit',
  CREDIT: 'credit',
  TRANSFER: 'transfer'
}

export const TRANSACTION_TYPE_VALUES = Object.values(TRANSACTION_TYPES)

function toId(value) {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function isTransfer(transaction) {
  return transaction?.type === TRANSACTION_TYPES.TRANSFER
}

/** Positive conversion rate; missing or invalid means 1:1. */
export function exchangeRateOf(transaction) {
  const rate = toAmount(transaction?.exchangeRate)
  return rate > 0 ? rate : 1
}

/** Amount the destination account receives from a transfer. */
export function transferDestinationAmount(transaction) {
  return roundMoney(Math.abs(Number(transaction?.amount) || 0) * exchangeRateOf(transaction))
}

/**
 * `amount` is always a positive magnitude. The direction comes from `type`:
 * debit subtracts, credit adds, transfer subtracts from the origin and adds
 * to the destination.
 */
export function normalizeTransaction(input = {}) {
  const type = TRANSACTION_TYPE_VALUES.includes(input.type) ? input.type : TRANSACTION_TYPES.DEBIT
  const transaction = {
    type,
    amount: toAmount(input.amount),
    date: input.date || todayISO(),
    reference: String(input.reference ?? '').trim(),
    description: String(input.description ?? '').trim(),
    registeredBy: toId(input.registeredBy),
    createdAt: input.createdAt || new Date().toISOString()
  }

  if (type === TRANSACTION_TYPES.TRANSFER) {
    transaction.originAccountId = toId(input.originAccountId)
    transaction.destinationAccountId = toId(input.destinationAccountId)
    // Rate from the origin currency to the destination currency.
    transaction.exchangeRate = exchangeRateOf(input)
  } else {
    transaction.accountId = toId(input.accountId)
  }

  return transaction
}

export function createTransactionDraft({
  type = TRANSACTION_TYPES.DEBIT,
  accountId = null,
  registeredBy = null,
  date = todayISO()
} = {}) {
  return {
    type,
    amount: null,
    date,
    reference: '',
    description: '',
    accountId: toId(accountId),
    originAccountId: null,
    destinationAccountId: null,
    exchangeRate: 1,
    registeredBy: toId(registeredBy)
  }
}

/** Returns an object of invalid fields; an empty object means valid. */
export function validateTransaction(transaction = {}) {
  const errors = {}
  if (!(Number(transaction.amount) > 0)) errors.amount = true
  if (!transaction.date) errors.date = true
  if (!String(transaction.description ?? '').trim()) errors.description = true

  if (isTransfer(transaction)) {
    if (!transaction.originAccountId) errors.originAccountId = true
    if (!transaction.destinationAccountId) errors.destinationAccountId = true
    if (
      transaction.originAccountId
      && transaction.destinationAccountId
      && Number(transaction.originAccountId) === Number(transaction.destinationAccountId)
    ) {
      errors.destinationAccountId = true
    }
  } else if (!transaction.accountId) {
    errors.accountId = true
  }

  return errors
}

/** Which accounts the transaction moves money in, with the signed delta. */
export function transactionDeltas(transaction) {
  const amount = Math.abs(Number(transaction?.amount) || 0)
  if (amount <= 0) return []

  if (isTransfer(transaction)) {
    const deltas = []
    if (transaction.originAccountId) deltas.push({ accountId: Number(transaction.originAccountId), delta: -amount })
    if (transaction.destinationAccountId) {
      deltas.push({
        accountId: Number(transaction.destinationAccountId),
        delta: roundMoney(amount * exchangeRateOf(transaction))
      })
    }
    return deltas
  }

  if (!transaction?.accountId) return []
  const delta = transaction.type === TRANSACTION_TYPES.CREDIT ? amount : -amount
  return [{ accountId: Number(transaction.accountId), delta }]
}

export function transactionAccountIds(transaction) {
  return transactionDeltas(transaction).map((entry) => entry.accountId)
}

export function touchesAccount(transaction, accountId) {
  const id = toId(accountId)
  if (id === null) return true
  return transactionAccountIds(transaction).includes(id)
}

export function sortTransactionsDesc(transactions = []) {
  return [...transactions].sort((a, b) => {
    const byDate = String(b.date || '').localeCompare(String(a.date || ''))
    if (byDate !== 0) return byDate
    return Number(b.id || 0) - Number(a.id || 0)
  })
}

export function filterTransactions(
  transactions = [],
  { accountId = null, type = null, search = '', from = null, to = null } = {}
) {
  const term = String(search ?? '').trim().toLowerCase()
  return transactions.filter((transaction) => {
    if (accountId !== null && accountId !== undefined && !touchesAccount(transaction, accountId)) return false
    if (type && transaction.type !== type) return false
    if (from && transaction.date < from) return false
    if (to && transaction.date > to) return false
    if (term) {
      const haystack = `${transaction.description || ''} ${transaction.reference || ''}`.toLowerCase()
      if (!haystack.includes(term)) return false
    }
    return true
  })
}
