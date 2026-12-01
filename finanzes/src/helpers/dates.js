/**
 * Local `YYYY-MM-DD` values throughout the app: they bind directly to
 * `ZnDateInput` and never shift because of time zones.
 */
export function toISODate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO() {
  return toISODate(new Date())
}

export function parseLocalDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''))
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

export function addDays(iso, days) {
  const date = parseLocalDate(iso)
  if (!date) return ''
  date.setDate(date.getDate() + Number(days || 0))
  return toISODate(date)
}

/** Adds months clamping the day to the last day of the target month. */
export function addMonths(iso, months) {
  const date = parseLocalDate(iso)
  if (!date) return ''
  const day = date.getDate()
  const target = new Date(date.getFullYear(), date.getMonth() + Number(months || 0), 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(day, lastDay))
  return toISODate(target)
}

/** Whole calendar days between two ISO dates (positive when `to` is later). */
export function daysBetween(fromISO, toISO) {
  const from = parseLocalDate(fromISO)
  const to = parseLocalDate(toISO)
  if (!from || !to) return null
  const fromUTC = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  const toUTC = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((toUTC - fromUTC) / 86400000)
}

export function startOfMonthISO(iso = todayISO()) {
  const date = parseLocalDate(iso) || new Date()
  return toISODate(new Date(date.getFullYear(), date.getMonth(), 1))
}

export function endOfMonthISO(iso = todayISO()) {
  const date = parseLocalDate(iso) || new Date()
  return toISODate(new Date(date.getFullYear(), date.getMonth() + 1, 0))
}

/** Ascending list of the last `count` dates ending at `endISO`. */
export function lastNDates(count = 30, endISO = todayISO()) {
  const dates = []
  for (let index = Number(count) - 1; index >= 0; index -= 1) {
    dates.push(addDays(endISO, -index))
  }
  return dates
}

export function formatDate(iso, locale = 'en') {
  const date = parseLocalDate(iso)
  if (!date) return ''
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
}

export function formatShortDate(iso, locale = 'en') {
  const date = parseLocalDate(iso)
  if (!date) return ''
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short' }).format(date)
}
