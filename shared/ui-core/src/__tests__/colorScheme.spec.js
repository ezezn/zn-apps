import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SEED_COLOR,
  colorSchemeVars,
  contrastRatio,
  createColorScheme,
  ensureContrast,
  parseColor
} from '../theme/colorScheme.js'
import {
  SCHEME_VARIANTS,
  resolveSchemeSeed,
  resolveThemeSeeds,
  semanticSchemeVars
} from '../theme/scheme.js'

const TEXT_PAIRS = [
  ['onPrimary', 'primary'],
  ['onPrimaryContainer', 'primaryContainer'],
  ['onSecondary', 'secondary'],
  ['onSecondaryContainer', 'secondaryContainer'],
  ['onTertiary', 'tertiary'],
  ['onTertiaryContainer', 'tertiaryContainer'],
  ['onSurface', 'surface'],
  ['onSurfaceVariant', 'surfaceVariant'],
  ['onBackground', 'background'],
  ['onSuccess', 'success'],
  ['onSuccessContainer', 'successContainer'],
  ['onWarning', 'warning'],
  ['onWarningContainer', 'warningContainer'],
  ['onInfo', 'info'],
  ['onInfoContainer', 'infoContainer'],
  ['onError', 'error'],
  ['onErrorContainer', 'errorContainer']
]

describe('parseColor', () => {
  it('accepts hex and rgb formats', () => {
    expect(parseColor('#6750A4')).toEqual({ r: 103, g: 80, b: 164 })
    expect(parseColor('6750a4')).toEqual({ r: 103, g: 80, b: 164 })
    expect(parseColor('#abc')).toEqual({ r: 170, g: 187, b: 204 })
    expect(parseColor('rgb(1, 2, 3)')).toEqual({ r: 1, g: 2, b: 3 })
    expect(parseColor('not-a-color')).toBeNull()
  })
})

describe('contrastRatio / ensureContrast', () => {
  it('computes the WCAG ratio', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0)
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5)
  })

  it('moves the foreground until it reaches the minimum contrast', () => {
    const adjusted = ensureContrast('#777777', '#888888', 4.5)
    expect(contrastRatio(adjusted, '#888888')).toBeGreaterThanOrEqual(4.5)
    expect(adjusted).toMatch(/^#[0-9A-F]{6}$/)
  })
})

describe('createColorScheme', () => {
  it('exposes every MD3 role used by the components', () => {
    const scheme = createColorScheme(DEFAULT_SEED_COLOR)

    for (const role of [
      'primary',
      'onPrimary',
      'primaryContainer',
      'onPrimaryContainer',
      'secondary',
      'secondaryContainer',
      'tertiary',
      'surface',
      'onSurface',
      'surfaceContainerLowest',
      'surfaceContainerLow',
      'surfaceContainer',
      'surfaceContainerHigh',
      'surfaceContainerHighest',
      'surfaceVariant',
      'onSurfaceVariant',
      'background',
      'outline',
      'outlineVariant',
      'error',
      'success',
      'warning',
      'info'
    ]) {
      expect(scheme[role], role).toMatch(/^#[0-9A-F]{6}$/)
    }
  })

  it('keeps WCAG AA contrast on every text/background pair in both modes', () => {
    for (const mode of ['light', 'dark']) {
      for (const seed of Object.values(SCHEME_VARIANTS)) {
        const scheme = createColorScheme(seed, { mode })
        for (const [foreground, background] of TEXT_PAIRS) {
          const ratio = contrastRatio(scheme[foreground], scheme[background])
          expect(ratio, `${mode} ${seed} ${foreground}/${background}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  })

  it('builds different tonal palettes for different seeds and modes', () => {
    const purple = createColorScheme('#6750A4')
    const green = createColorScheme('#2E7D32')
    const purpleDark = createColorScheme('#6750A4', { mode: 'dark' })

    expect(purple.primary).not.toBe(green.primary)
    expect(purple.primary).not.toBe(purpleDark.primary)
    expect(purple.surfaceContainer).not.toBe(green.surfaceContainer)
  })

  it('falls back to the default seed for invalid input', () => {
    expect(createColorScheme('not-a-color').primary).toBe(
      createColorScheme(DEFAULT_SEED_COLOR).primary
    )
  })
})

describe('colorSchemeVars', () => {
  it('maps roles to CSS custom properties', () => {
    const vars = colorSchemeVars('#2E7D32')

    expect(vars['--md-primary']).toMatch(/^#[0-9A-F]{6}$/)
    expect(vars['--md-on-primary']).toBeDefined()
    expect(vars['--md-surface-container-highest']).toBeDefined()
  })

  it('turns the seed container into the card surface in container mode', () => {
    const scheme = createColorScheme('#B3261E')
    const vars = colorSchemeVars('#B3261E', { decoration: 'container' })

    expect(vars['--md-surface']).toBe(scheme.primaryContainer)
    expect(vars['--md-on-surface']).toBe(scheme.onPrimaryContainer)
    expect(contrastRatio(vars['--md-on-surface'], vars['--md-surface'])).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(vars['--md-on-surface-variant'], vars['--md-surface'])).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps selected chips visible and readable on a tinted card', () => {
    for (const mode of ['light', 'dark']) {
      for (const seed of Object.values(SCHEME_VARIANTS)) {
        const vars = colorSchemeVars(seed, { mode, decoration: 'container' })
        const background = vars['--md-secondary-container']
        const foreground = vars['--md-on-secondary-container']

        expect(contrastRatio(foreground, background), `${mode} ${seed}`).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(background, vars['--md-surface']), `${mode} ${seed}`).toBeGreaterThanOrEqual(3)
      }
    }
  })
})

describe('scheme seeds', () => {
  it('resolves named schemes and lets color win', () => {
    expect(resolveSchemeSeed({ scheme: 'success' })).toBe(SCHEME_VARIANTS.success)
    expect(resolveSchemeSeed({ scheme: 'default' })).toBe('')
    expect(resolveSchemeSeed({ scheme: 'success', color: '#123456' })).toBe('#123456')
    expect(resolveSchemeSeed({ scheme: 'success', seeds: { success: '#00897B' } })).toBe('#00897B')
  })

  it('builds an app theme from a primary or semantic seed', () => {
    const fromColor = resolveThemeSeeds({ color: '#00897B' })
    expect(fromColor.rootSeed).toBe('#00897B')
    expect(fromColor.seeds.primary).toBe('#00897B')

    const fromScheme = resolveThemeSeeds({ scheme: 'success' })
    expect(fromScheme.rootSeed).toBe(SCHEME_VARIANTS.success)

    const custom = resolveThemeSeeds({ schemes: { success: '#00897B' } })
    expect(custom.seeds.success).toBe('#00897B')
    expect(custom.rootSeed).toBe('')
  })

  it('generates semantic role tokens from the provided seeds', () => {
    const vars = semanticSchemeVars({ success: '#00897B', warning: '#F57C00' })
    const success = createColorScheme('#00897B')

    expect(vars['--md-success']).toBe(success.success)
    expect(vars['--md-on-success-container']).toBe(success.onSuccessContainer)
    expect(vars['--md-warning']).toBeDefined()
    expect(vars['--md-error']).toBeUndefined()
  })
})
