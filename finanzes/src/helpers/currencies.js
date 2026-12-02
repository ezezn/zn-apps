/** Currencies the app can format and assign to accounts. */
export const CURRENCY_CODES = ['USD', 'ARS', 'EUR', 'MXN']

export const DEFAULT_CURRENCY = 'USD'

/** Currency codes only; anything else means "use the app default". */
export function normalizeCurrency(value) {
  return CURRENCY_CODES.includes(value) ? value : null
}
