import { colorSchemeVars, createColorScheme } from './colorScheme.js'

/**
 * Semantic seeds for the `scheme` prop. `color` accepts any custom seed and
 * wins over `scheme`. `default` means "inherit the app theme" (no variables).
 */
export const SCHEME_VARIANTS = Object.freeze({
  primary: '#6750A4',
  success: '#2E7D32',
  warning: '#C77700',
  info: '#0288D1',
  error: '#B3261E',
  neutral: '#79747E'
})

export const SCHEME_VARIANT_VALUES = Object.freeze(['default', ...Object.keys(SCHEME_VARIANTS)])

/** Injection key: `ZnApp` publishes its (customizable) semantic seeds. */
export const schemeRegistryKey = Symbol('zn-scheme-seeds')

export function isSchemeVariant(value) {
  return !value || SCHEME_VARIANT_VALUES.includes(value)
}

/** Seed for a `scheme` / `color` pair; empty string means no tint. */
export function resolveSchemeSeed({ scheme = '', color = '', seeds = SCHEME_VARIANTS } = {}) {
  if (color) return String(color)
  if (!scheme || scheme === 'default') return ''
  return (seeds && seeds[scheme]) || SCHEME_VARIANTS[scheme] || ''
}

export function schemeVars({
  scheme = '',
  color = '',
  mode = 'light',
  decoration = 'surface',
  seeds = SCHEME_VARIANTS
} = {}) {
  const seed = resolveSchemeSeed({ scheme, color, seeds })
  return seed ? colorSchemeVars(seed, { mode, decoration }) : {}
}

/**
 * Seeds for a root theme: `primary` plus the semantic roles. `color` sets the
 * primary; `scheme` picks one semantic seed as the app-wide primary.
 */
export function resolveThemeSeeds({ color = '', scheme = 'default', schemes = null } = {}) {
  const custom = schemes && typeof schemes === 'object' ? schemes : {}
  const primary = color || custom.primary || SCHEME_VARIANTS.primary
  const merged = { ...SCHEME_VARIANTS, ...custom, primary }
  const rootSeed = color || (scheme && scheme !== 'default' ? merged[scheme] : '') || ''
  return { seeds: merged, rootSeed }
}

/** `--md-success*`, `--md-warning*`, `--md-info*` and `--md-error*` roles. */
export function semanticSchemeVars(seeds = {}, { mode = 'light' } = {}) {
  const vars = {}
  for (const role of ['error', 'success', 'warning', 'info']) {
    if (!seeds[role]) continue
    const scheme = createColorScheme(seeds[role], { mode })
    const capitalized = `${role[0].toUpperCase()}${role.slice(1)}`
    vars[`--md-${role}`] = scheme[role]
    vars[`--md-on-${role}`] = scheme[`on${capitalized}`]
    vars[`--md-${role}-container`] = scheme[`${role}Container`]
    vars[`--md-on-${role}-container`] = scheme[`on${capitalized}Container`]
  }
  return vars
}
