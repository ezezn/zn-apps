import { afterEach, describe, expect, it } from 'vitest'
import { setCurrencyDisplayPreference, useMoney } from '../composables/useMoney.js'

describe('useMoney display preference', () => {
  afterEach(() => {
    setCurrencyDisplayPreference('code')
  })

  it('formats every amount with the symbol when the preference is symbol', () => {
    setCurrencyDisplayPreference('symbol')
    const { money, signedMoney, currencyDisplay } = useMoney()

    expect(currencyDisplay.value).toBe('symbol')
    expect(money(1234.5, 'ARS')).toBe('$1,234.50')
    expect(money(1234.5, 'USD')).toBe('U$S1,234.50')
    expect(signedMoney(-450, 'EUR')).toBe('−€450.00')
  })

  it('goes back to the code after the amount', () => {
    setCurrencyDisplayPreference('symbol')
    setCurrencyDisplayPreference('code')

    const { money } = useMoney()
    expect(money(1234.5, 'ARS')).toBe('1,234.50 ARS')
  })
})
