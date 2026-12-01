import { describe, expect, it } from 'vitest'
import { computeFinanceTask } from '../helpers/workerTasks.js'

const transactions = [
  { id: 1, type: 'credit', amount: 100, date: '2026-01-01', accountId: 1 },
  { id: 2, type: 'debit', amount: 25, date: '2026-01-02', accountId: 1 }
]

describe('finance worker tasks', () => {
  it('recalculates daily balances', () => {
    const result = computeFinanceTask('recalculate', { transactions })
    expect(result.balances).toEqual([
      { accountId: 1, date: '2026-01-01', balance: 100 },
      { accountId: 1, date: '2026-01-02', balance: 75 }
    ])
  })

  it('aggregates the summary used by dashlets and charts', () => {
    const result = computeFinanceTask('summary', { transactions, to: '2026-01-31' })
    expect(result).toMatchObject({
      income: 100,
      expenses: 25,
      net: 75,
      total: 75
    })
    expect(result.series).toEqual([
      { date: '2026-01-01', value: 100 },
      { date: '2026-01-02', value: 75 }
    ])
  })

  it('rejects unknown tasks', () => {
    expect(() => computeFinanceTask('nope')).toThrow('Unknown finance task: nope')
  })
})
