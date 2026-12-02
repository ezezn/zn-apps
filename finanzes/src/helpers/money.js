/** Rounds to cents so sums never drift with floating point noise. */
export function roundMoney(value) {
  return Math.round((Number(value) || 0) * 100) / 100
}

/** Accepts numbers or `"1.234,56"`-style strings and returns a positive magnitude. */
export function toAmount(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? Math.abs(value) : 0
  const text = String(value ?? '').trim()
  if (!text) return 0
  const normalized = text.replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? Math.abs(parsed) : 0
}

/** Applies the domain sign: debits subtract, credits add, transfers are neutral. */
export function signedAmount(transaction) {
  const amount = roundMoney(transaction?.amount)
  if (transaction?.type === 'debit') return -amount
  if (transaction?.type === 'credit') return amount
  return 0
}

export const CURRENCY_DISPLAY = {
  CODE: 'code',
  SYMBOL: 'symbol'
}

/** Symbols shown before the amount; Intl falls back to the code for some. */
export const CURRENCY_SYMBOLS = {
  USD: 'U$S',
  ARS: '$',
  EUR: '€',
  MXN: 'MX$'
}

/**
 * `code` shows the code after the amount (`1,200.00 USD`); `symbol` uses the
 * locale currency symbol before it (`$1,200.00`).
 */
export function formatMoney(value, locale = 'en', currency = 'USD', display = CURRENCY_DISPLAY.CODE) {
  const amount = Number(value) || 0
  try {
    const number = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
    if (display === CURRENCY_DISPLAY.SYMBOL) {
      return `${CURRENCY_SYMBOLS[currency] || currency}${number}`
    }
    return `${number} ${currency}`
  } catch {
    return `${(Math.round(amount * 100) / 100).toFixed(2)} ${currency}`
  }
}

/** Explicit sign for movements: `+1,200.00 USD` / `−450.00 USD`. */
export function formatSignedMoney(value, locale = 'en', currency = 'USD', display = CURRENCY_DISPLAY.CODE) {
  const amount = Number(value) || 0
  const text = formatMoney(Math.abs(amount), locale, currency, display)
  if (amount > 0) return `+${text}`
  if (amount < 0) return `−${text}`
  return text
}
