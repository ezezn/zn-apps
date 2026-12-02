import { describe, expect, it } from 'vitest'
import { formatMoney, formatSignedMoney } from '../helpers/money.js'

describe('money formatting', () => {
  it('shows the code after the amount by default', () => {
    expect(formatMoney(1234.5, 'en', 'USD')).toBe('1,234.50 USD')
    expect(formatMoney(12345.5, 'es', 'ARS')).toBe('12.345,50 ARS')
  })

  it('shows the symbol of each currency before the amount when requested', () => {
    expect(formatMoney(1234.5, 'en', 'USD', 'symbol')).toBe('U$S1,234.50')
    expect(formatMoney(1234.5, 'en', 'ARS', 'symbol')).toBe('$1,234.50')
    expect(formatMoney(12345.5, 'es', 'EUR', 'symbol')).toBe('€12.345,50')
  })

  it('keeps the explicit sign in both displays', () => {
    expect(formatSignedMoney(-450, 'en', 'USD')).toBe('−450.00 USD')
    expect(formatSignedMoney(450, 'en', 'USD', 'symbol')).toBe('+U$S450.00')
  })
})
