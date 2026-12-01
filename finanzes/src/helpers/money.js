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

export function formatMoney(value, locale = 'en', currency = 'USD') {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Number(value) || 0)
  } catch {
    return `${currency} ${(Math.round((Number(value) || 0) * 100) / 100).toFixed(2)}`
  }
}

/** Explicit sign for movements: `+$ 1.200,00` / `−$ 450,00`. */
export function formatSignedMoney(value, locale = 'en', currency = 'USD') {
  const amount = Number(value) || 0
  const text = formatMoney(Math.abs(amount), locale, currency)
  if (amount > 0) return `+${text}`
  if (amount < 0) return `−${text}`
  return text
}
