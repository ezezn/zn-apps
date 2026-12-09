import { describe, expect, it } from 'vitest'
import {
  addFrequency,
  isDueToday,
  isOverdue,
  isPaidInMonth,
  lastPaidAt,
  monthScheduled,
  normalizeScheduled,
  overdueScheduled,
  paymentChartRows,
  upcomingScheduled,
  validateScheduled
} from '../helpers/scheduled.js'

describe('recurrences', () => {
  it('advances each frequency from the due date', () => {
    expect(addFrequency('2026-01-10', 'weekly')).toBe('2026-01-17')
    expect(addFrequency('2026-01-10', 'biweekly')).toBe('2026-01-24')
    expect(addFrequency('2026-01-10', 'monthly')).toBe('2026-02-10')
    expect(addFrequency('2026-01-10', 'bimonthly')).toBe('2026-03-10')
  })

  it('clamps the day when the target month is shorter', () => {
    expect(addFrequency('2026-01-31', 'monthly')).toBe('2026-02-28')
    expect(addFrequency('2026-08-31', 'bimonthly')).toBe('2026-10-31')
  })
})

describe('scheduled payments', () => {
  const pending = (overrides = {}) => ({
    id: 1,
    name: 'Rent',
    approximateAmount: 500,
    frequency: 'monthly',
    dueDate: '2026-01-10',
    status: 'pending',
    type: 'debit',
    accountId: 1,
    payments: [],
    ...overrides
  })

  it('normalizes defaults and payment history', () => {
    const entry = normalizeScheduled({
      name: '  Internet ',
      approximateAmount: '1.200',
      dueDate: '2026-02-01',
      payments: [{ transactionId: '7', amount: '1.100', paidAt: '2026-01-01' }]
    })

    expect(entry.name).toBe('Internet')
    expect(entry.frequency).toBe('monthly')
    expect(entry.status).toBe('pending')
    expect(entry.payments[0]).toEqual({
      transactionId: 7,
      amount: 1100,
      paidAt: '2026-01-01',
      dueDate: ''
    })
  })

  it('validates required fields and the transfer destination', () => {
    expect(validateScheduled({ type: 'debit' })).toEqual({
      name: true,
      approximateAmount: true,
      frequency: true,
      dueDate: true,
      accountId: true
    })

    const errors = validateScheduled({
      name: 'Move',
      approximateAmount: 10,
      frequency: 'monthly',
      dueDate: '2026-01-01',
      type: 'transfer',
      accountId: 1,
      destinationAccountId: 1
    })
    expect(errors.destinationAccountId).toBe(true)
  })

  it('derives overdue and due-today from the due date', () => {
    expect(isOverdue(pending({ dueDate: '2026-01-01' }), '2026-01-02')).toBe(true)
    expect(isOverdue(pending({ dueDate: '2026-01-02' }), '2026-01-02')).toBe(false)
    expect(isDueToday(pending({ dueDate: '2026-01-02' }), '2026-01-02')).toBe(true)
    expect(isOverdue(pending({ status: 'paid', dueDate: '2026-01-01' }), '2026-01-02')).toBe(false)
  })

  it('lists pending payments soonest first and separates overdue ones', () => {
    const list = [
      pending({ id: 1, dueDate: '2026-02-01' }),
      pending({ id: 2, dueDate: '2026-01-05' }),
      pending({ id: 3, dueDate: '2026-01-01' }),
      pending({ id: 4, status: 'paid', dueDate: '2026-01-01' })
    ]

    expect(upcomingScheduled(list, '2026-01-10').map((entry) => entry.id)).toEqual([3, 2, 1])
    expect(overdueScheduled(list, '2026-01-10').map((entry) => entry.id)).toEqual([3, 2])
  })

  it('derives the month view from due dates and registered payments', () => {
    const list = [
      pending({ id: 1, dueDate: '2026-06-05' }),
      pending({
        id: 2,
        dueDate: '2026-07-05',
        payments: [{ paidAt: '2026-06-04', amount: 500 }]
      }),
      pending({ id: 3, dueDate: '2026-08-01' }),
      pending({
        id: 4,
        dueDate: '2026-06-20',
        payments: [{ paidAt: '2026-05-20', amount: 480 }]
      })
    ]

    const month = monthScheduled(list, '2026-06-15')
    expect(month.pending.map((entry) => entry.id)).toEqual([1, 4])
    expect(month.paid.map((entry) => entry.id)).toEqual([2])
    expect(month.later.map((entry) => entry.id)).toEqual([3])

    expect(isPaidInMonth(list[1], '2026-06-15')).toBe(true)
    expect(isPaidInMonth(list[2], '2026-06-15')).toBe(false)
    expect(isPaidInMonth(pending({ status: 'paid', dueDate: '2026-06-30' }), '2026-06-15')).toBe(true)
    expect(lastPaidAt(list[1])).toBe('2026-06-04')
    expect(lastPaidAt(list[3])).toBe('2026-05-20')
  })

  it('turns the last payments into chart rows', () => {
    const entry = pending({
      payments: [
        { paidAt: '2026-01-01', amount: 500 },
        { paidAt: '2026-02-01', amount: 520 }
      ]
    })
    expect(paymentChartRows(entry)).toEqual([
      { date: '2026-01-01', value: 500 },
      { date: '2026-02-01', value: 520 }
    ])
  })
})
