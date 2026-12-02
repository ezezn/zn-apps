import { describe, expect, it } from 'vitest'
import { accountCurrency, accountSummaryEntries, normalizeAccount } from '../helpers/accounts.js'

describe('account currency', () => {
  it('keeps a supported currency and falls back to the app default otherwise', () => {
    expect(normalizeAccount({ name: 'Wallet', currency: 'EUR' }).currency).toBe('EUR')
    expect(normalizeAccount({ name: 'Wallet', currency: 'GBP' }).currency).toBeNull()
    expect(accountCurrency({ currency: 'ARS' }, 'USD')).toBe('ARS')
    expect(accountCurrency({ currency: null }, 'USD')).toBe('USD')
  })
})

describe('account summary entries', () => {
  const accounts = [
    { id: 1, name: 'Main', parentId: null, currency: 'USD' },
    { id: 2, name: 'Child', parentId: 1, currency: 'ARS' }
  ]

  it('lists main accounts followed by their secondary accounts', () => {
    expect(accountSummaryEntries(accounts).map((entry) => [entry.account.id, entry.parent?.id ?? null]))
      .toEqual([
        [1, null],
        [2, 1]
      ])
  })
})
