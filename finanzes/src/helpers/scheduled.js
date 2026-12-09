import { addDays, addMonths, todayISO } from './dates.js'
import { toAmount } from './money.js'
import { TRANSACTION_TYPES } from './transactions.js'

export const FREQUENCIES = {
  WEEKLY: 'weekly',
  BIWEEKLY: 'biweekly',
  MONTHLY: 'monthly',
  BIMONTHLY: 'bimonthly'
}

export const FREQUENCY_VALUES = Object.values(FREQUENCIES)

export const FREQUENCY_LABEL_KEYS = {
  [FREQUENCIES.WEEKLY]: 'frequencies.weekly',
  [FREQUENCIES.BIWEEKLY]: 'frequencies.biweekly',
  [FREQUENCIES.MONTHLY]: 'frequencies.monthly',
  [FREQUENCIES.BIMONTHLY]: 'frequencies.bimonthly'
}

export function frequencyLabelKey(frequency) {
  return FREQUENCY_LABEL_KEYS[frequency] || FREQUENCY_LABEL_KEYS[FREQUENCIES.MONTHLY]
}

export function addFrequency(iso, frequency) {
  switch (frequency) {
    case FREQUENCIES.WEEKLY:
      return addDays(iso, 7)
    case FREQUENCIES.BIWEEKLY:
      return addDays(iso, 14)
    case FREQUENCIES.BIMONTHLY:
      return addMonths(iso, 2)
    case FREQUENCIES.MONTHLY:
    default:
      return addMonths(iso, 1)
  }
}

export function nextDueDate(dueDate, frequency) {
  return addFrequency(dueDate || todayISO(), frequency)
}

function toId(value) {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function normalizePayment(payment = {}) {
  return {
    transactionId: toId(payment.transactionId),
    amount: toAmount(payment.amount),
    paidAt: payment.paidAt || todayISO(),
    dueDate: payment.dueDate || ''
  }
}

export function normalizeScheduled(input = {}) {
  const frequency = FREQUENCY_VALUES.includes(input.frequency) ? input.frequency : FREQUENCIES.MONTHLY
  const type = Object.values(TRANSACTION_TYPES).includes(input.type) ? input.type : TRANSACTION_TYPES.DEBIT
  const transfer = type === TRANSACTION_TYPES.TRANSFER

  return {
    name: String(input.name ?? '').trim(),
    approximateAmount: toAmount(input.approximateAmount),
    frequency,
    dueDate: input.dueDate || todayISO(),
    status: input.status === 'paid' ? 'paid' : 'pending',
    type,
    accountId: toId(input.accountId),
    destinationAccountId: transfer ? toId(input.destinationAccountId) : null,
    ownerId: toId(input.ownerId),
    payments: Array.isArray(input.payments) ? input.payments.map(normalizePayment) : [],
    createdAt: input.createdAt || new Date().toISOString()
  }
}

export function createScheduledDraft({ ownerId = null, accountId = null, dueDate = todayISO() } = {}) {
  return {
    name: '',
    approximateAmount: null,
    frequency: FREQUENCIES.MONTHLY,
    dueDate,
    status: 'pending',
    type: TRANSACTION_TYPES.DEBIT,
    accountId: toId(accountId),
    destinationAccountId: null,
    ownerId: toId(ownerId),
    payments: []
  }
}

/** Returns an object of invalid fields; an empty object means valid. */
export function validateScheduled(scheduled = {}) {
  const errors = {}
  if (!String(scheduled.name ?? '').trim()) errors.name = true
  if (!(Number(scheduled.approximateAmount) > 0)) errors.approximateAmount = true
  if (!FREQUENCY_VALUES.includes(scheduled.frequency)) errors.frequency = true
  if (!scheduled.dueDate) errors.dueDate = true

  if (scheduled.type === TRANSACTION_TYPES.TRANSFER) {
    if (!scheduled.accountId) errors.accountId = true
    if (!scheduled.destinationAccountId) errors.destinationAccountId = true
    if (
      scheduled.accountId
      && scheduled.destinationAccountId
      && Number(scheduled.accountId) === Number(scheduled.destinationAccountId)
    ) {
      errors.destinationAccountId = true
    }
  } else if (!scheduled.accountId) {
    errors.accountId = true
  }

  return errors
}

export function isOverdue(scheduled, today = todayISO()) {
  return scheduled?.status !== 'paid' && Boolean(scheduled?.dueDate) && scheduled.dueDate < today
}

export function isDueToday(scheduled, today = todayISO()) {
  return scheduled?.status !== 'paid' && scheduled?.dueDate === today
}

/** Pending scheduled payments, soonest due date first. */
export function upcomingScheduled(scheduled = [], today = todayISO()) {
  return scheduled
    .filter((entry) => entry.status !== 'paid' && entry.dueDate)
    .slice()
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || Number(a.id || 0) - Number(b.id || 0))
}

export function overdueScheduled(scheduled = [], today = todayISO()) {
  return upcomingScheduled(scheduled, today).filter((entry) => isOverdue(entry, today))
}

/** True when `iso` falls in the same calendar month as `reference`. */
export function isSameMonth(iso, reference = todayISO()) {
  if (!iso) return false
  return String(iso).slice(0, 7) === String(reference).slice(0, 7)
}

/** Date of the latest registered payment, or an empty string. */
export function lastPaidAt(scheduled) {
  const payments = Array.isArray(scheduled?.payments) ? scheduled.payments : []
  return payments.reduce(
    (latest, payment) => (payment.paidAt > latest ? payment.paidAt : latest),
    ''
  )
}

/**
 * An entry counts as paid in the month when it registered a payment then; a
 * stored `paid` status with a due date in the month also counts.
 */
export function isPaidInMonth(scheduled, reference = todayISO()) {
  if (!scheduled) return false
  const payments = Array.isArray(scheduled.payments) ? scheduled.payments : []
  if (payments.some((payment) => isSameMonth(payment.paidAt, reference))) return true
  return scheduled.status === 'paid' && isSameMonth(scheduled.dueDate, reference)
}

/**
 * Splits a series list into the month view: pending occurrences due this
 * month, entries already paid this month, and everything else.
 */
export function monthScheduled(scheduled = [], reference = todayISO()) {
  const byDue = (a, b) =>
    String(a.dueDate).localeCompare(String(b.dueDate)) || Number(a.id || 0) - Number(b.id || 0)
  const pending = []
  const paid = []
  const later = []

  for (const entry of scheduled) {
    if (!entry) continue
    if (entry.status !== 'paid' && isSameMonth(entry.dueDate, reference)) pending.push(entry)
    else if (isPaidInMonth(entry, reference)) paid.push(entry)
    else later.push(entry)
  }

  pending.sort(byDue)
  paid.sort((a, b) => lastPaidAt(b).localeCompare(lastPaidAt(a)) || byDue(a, b))
  later.sort(byDue)

  return { pending, paid, later }
}

/** Last payments as chart rows for the expanded card. */
export function paymentChartRows(scheduled, limit = 6) {
  const payments = Array.isArray(scheduled?.payments) ? scheduled.payments : []
  return payments.slice(-limit).map((payment) => ({
    date: payment.paidAt,
    value: payment.amount
  }))
}
