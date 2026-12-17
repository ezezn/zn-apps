/**
 * Generación y validación del identificador de proyecto (`projectName`).
 * Es un slug seguro para rutas/identificadores y para nombrar las bases de
 * datos aisladas de cada colección: minúsculas, dígitos y guiones simples.
 * Nunca se confunde con el nombre visual editable (`displayName`).
 */

export const PROJECT_NAME_MAX_LENGTH = 48
export const PROJECT_NAME_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/

/** Nombres reservados que no pueden usarse como carpeta de colección. */
export const RESERVED_PROJECT_NAMES = Object.freeze([
  'catalog',
  'structure',
  'data',
  'index',
  'system',
  'zhell'
])

/** Quita acentos y caracteres inválidos; devuelve un slug kebab-case estable. */
export function sanitizeProjectName(input) {
  const raw = String(input ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')

  if (!raw) return ''

  const prefixed = /^[a-z]/.test(raw) ? raw : `c-${raw}`
  return prefixed
    .slice(0, PROJECT_NAME_MAX_LENGTH)
    .replace(/-+$/g, '')
}

export function isValidProjectName(value) {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= PROJECT_NAME_MAX_LENGTH
    && PROJECT_NAME_PATTERN.test(value)
}

export function isReservedProjectName(value) {
  return RESERVED_PROJECT_NAMES.includes(value)
}

/**
 * Devuelve un `projectName` único frente a los ya existentes, agregando un
 * sufijo numérico (`-2`, `-3`, …) sin exceder el largo máximo.
 */
export function uniqueProjectName(base, existing = []) {
  const taken = new Set([...existing].map((name) => String(name)))
  const root = sanitizeProjectName(base) || 'coleccion'
  if (!taken.has(root) && !isReservedProjectName(root)) return root

  let counter = 2
  while (counter < 10000) {
    const suffix = `-${counter}`
    const trimmed = root.slice(0, PROJECT_NAME_MAX_LENGTH - suffix.length).replace(/-+$/g, '')
    const candidate = `${trimmed}${suffix}`
    if (!taken.has(candidate) && !isReservedProjectName(candidate)) return candidate
    counter += 1
  }
  return `${root.slice(0, 40)}-${Date.now()}`
}

/** Genera el identificador a partir del nombre visual, evitando colisiones. */
export function generateProjectName(displayName, existing = []) {
  return uniqueProjectName(
    sanitizeProjectName(displayName) || 'coleccion',
    existing
  )
}

/**
 * Valida un identificador tal como lo escribió la persona.
 * Devuelve `{ valid, code }` donde `code` es un sufijo de i18n:
 * `required` | `format` | `reserved` | `taken`.
 */
export function validateProjectName(value, { existing = [], current = null } = {}) {
  const name = String(value ?? '')
  if (!name) return { valid: false, code: 'required' }
  if (!isValidProjectName(name)) return { valid: false, code: 'format' }
  if (isReservedProjectName(name)) return { valid: false, code: 'reserved' }
  if (name !== current && existing.includes(name)) return { valid: false, code: 'taken' }
  return { valid: true, code: null }
}
