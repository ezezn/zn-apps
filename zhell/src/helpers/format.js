/** Formatea una fecha según la configuración de visualización del campo. */
export function formatDateByConfig(value, config = {}, locale = 'es') {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  const pattern = config?.visualization?.formatString
  if (typeof pattern === 'string' && pattern.trim() !== '') {
    const pad = (part, length = 2) => String(part).padStart(length, '0')
    return pattern
      .replace(/YYYY/g, String(date.getFullYear()))
      .replace(/YY/g, String(date.getFullYear()).slice(-2))
      .replace(/MM/g, pad(date.getMonth() + 1))
      .replace(/DD/g, pad(date.getDate()))
      .replace(/HH/g, pad(date.getHours()))
      .replace(/mm/g, pad(date.getMinutes()))
      .replace(/ss/g, pad(date.getSeconds()))
  }
  const display = config?.visualization?.display || config?.behavior?.format || 'date'
  try {
    if (display === 'datetime') {
      return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(date)
    }
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
  } catch {
    return date.toISOString()
  }
}

/** Formatea una marca de tiempo ISO con el locale activo. */
export function formatDateTime(value, locale = 'es') {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date)
  } catch {
    return date.toISOString()
  }
}
