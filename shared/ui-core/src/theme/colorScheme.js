/**
 * Dynamic MD3 color scheme.
 *
 * Given one seed color, this module builds a tonal palette and the MD3 role
 * tokens (`primary`, `surface`, `on-*`, containers, elevation levels…) so a
 * component can be tinted with any color while keeping text and icons legible.
 *
 * Tones are generated in OKLCH (perceptually uniform lightness) and every
 * text/background pair is checked with the WCAG contrast formula; when a pair
 * falls below 4.5:1 the foreground is moved along the lightness axis until it
 * passes.
 */

export const DEFAULT_SEED_COLOR = '#6750A4'
const MIN_TEXT_CONTRAST = 4.5
const MIN_UI_CONTRAST = 3

/* ==========================================================================
   Color parsing and conversion
   ========================================================================== */

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function hexChannel(value) {
  return Math.round(clamp(value, 0, 255)).toString(16).padStart(2, '0')
}

function rgbToHex({ r, g, b }) {
  return `#${hexChannel(r)}${hexChannel(g)}${hexChannel(b)}`.toUpperCase()
}

/** Accepts `#rgb`, `#rrggbb`, `#rrggbbaa` (alpha ignored) and `rgb(a)`. */
export function parseColor(input) {
  const text = String(input ?? '').trim()
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(text)
  if (hex) {
    let digits = hex[1]
    if (digits.length === 3) digits = [...digits].map((digit) => digit + digit).join('')
    return {
      r: parseInt(digits.slice(0, 2), 16),
      g: parseInt(digits.slice(2, 4), 16),
      b: parseInt(digits.slice(4, 6), 16)
    }
  }

  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(text)
  if (rgb) {
    return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) }
  }

  return null
}

function srgbToLinear(channel) {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function linearToSrgb(channel) {
  const value = clamp(channel)
  return 255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055)
}

function rgbToOklab({ r, g, b }) {
  const lr = srgbToLinear(r)
  const lg = srgbToLinear(g)
  const lb = srgbToLinear(b)

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb

  const lRoot = Math.cbrt(l)
  const mRoot = Math.cbrt(m)
  const sRoot = Math.cbrt(s)

  return {
    l: 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot,
    a: 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot,
    b: 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot
  }
}

function oklabToLinearRgb({ l, a, b }) {
  const lRoot = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const mRoot = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const sRoot = (l - 0.0894841775 * a - 1.291485548 * b) ** 3

  return {
    r: 4.0767416621 * lRoot - 3.3077115913 * mRoot + 0.2309699292 * sRoot,
    g: -1.2684380046 * lRoot + 2.6097574011 * mRoot - 0.3413193965 * sRoot,
    b: -0.0041960863 * lRoot - 0.7034186147 * mRoot + 1.707614701 * sRoot
  }
}

function rgbToOklch(rgb) {
  const { l, a, b } = rgbToOklab(rgb)
  return {
    l,
    c: Math.hypot(a, b),
    h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
  }
}

/** OKLCH → hex, reducing chroma until the color fits the sRGB gamut. */
function oklchToHex({ l, c, h }, options = {}) {
  const hue = (h * Math.PI) / 180
  let chroma = Math.max(0, options.maxChroma ?? c)

  for (let attempt = 0; attempt < 48; attempt += 1) {
    const linear = oklabToLinearRgb({
      l: clamp(l),
      a: Math.cos(hue) * chroma,
      b: Math.sin(hue) * chroma
    })
    const inGamut = [linear.r, linear.g, linear.b].every(
      (channel) => channel >= -0.0005 && channel <= 1.0005
    )
    if (inGamut) break
    chroma *= 0.9
  }

  const linear = oklabToLinearRgb({
    l: clamp(l),
    a: Math.cos(hue) * chroma,
    b: Math.sin(hue) * chroma
  })

  return rgbToHex({
    r: linearToSrgb(linear.r),
    g: linearToSrgb(linear.g),
    b: linearToSrgb(linear.b)
  })
}

function hexToOklch(input) {
  return rgbToOklch(parseColor(input) || parseColor(DEFAULT_SEED_COLOR))
}

/* ==========================================================================
   Contrast (WCAG 2.1)
   ========================================================================== */

function relativeLuminance(color) {
  const rgb = parseColor(color)
  if (!rgb) return 0
  const r = srgbToLinear(rgb.r)
  const g = srgbToLinear(rgb.g)
  const b = srgbToLinear(rgb.b)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two colors (1..21). */
export function contrastRatio(foreground, background) {
  const first = relativeLuminance(foreground)
  const second = relativeLuminance(background)
  const lighter = Math.max(first, second)
  const darker = Math.min(first, second)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Moves `foreground` along the OKLCH lightness axis, preserving hue and
 * chroma, until it reaches `min` contrast against `background`.
 */
export function ensureContrast(foreground, background, min = MIN_TEXT_CONTRAST) {
  if (contrastRatio(foreground, background) >= min) return foreground

  const lch = hexToOklch(foreground)
  // A mid-tone background may need to darken even when it is not "light":
  // pick the direction that can actually reach the target ratio.
  const blackRatio = contrastRatio('#000000', background)
  const whiteRatio = contrastRatio('#FFFFFF', background)
  const direction = whiteRatio >= blackRatio ? 1 : -1

  for (let step = 1; step <= 50; step += 1) {
    const lightness = clamp(lch.l + direction * step * 0.02)
    const candidate = oklchToHex({ ...lch, l: lightness })
    if (contrastRatio(candidate, background) >= min) return candidate
    if (lightness <= 0 || lightness >= 1) break
  }

  return direction < 0 ? '#000000' : '#FFFFFF'
}

/* ==========================================================================
   Scheme generation
   ========================================================================== */

const ERROR_SEED = '#B3261E'
const SUCCESS_SEED = '#2E7D32'
const WARNING_SEED = '#C77700'
const INFO_SEED = '#0288D1'

const cache = new Map()

function toneFactory(lch, chromaScale = 1) {
  return (tone) => oklchToHex({ ...lch, l: clamp(tone / 100) }, { maxChroma: lch.c * chromaScale })
}

/**
 * Builds the MD3 role tokens for a seed color.
 *
 * @param {string} seed any CSS hex/rgb color
 * @param {{ mode?: 'light' | 'dark' }} options
 * @returns {Record<string, string>}
 */
export function createColorScheme(seed = DEFAULT_SEED_COLOR, { mode = 'light' } = {}) {
  const parsed = parseColor(seed) || parseColor(DEFAULT_SEED_COLOR)
  const resolvedMode = mode === 'dark' ? 'dark' : 'light'
  const key = `${rgbToHex(parsed)}|${resolvedMode}`
  if (cache.has(key)) return cache.get(key)

  const seedLch = rgbToOklch(parsed)
  const dark = resolvedMode === 'dark'
  const tones = toneFactory(seedLch)
  const muted = toneFactory(seedLch, 0.38)
  const tertiary = toneFactory({ ...seedLch, h: (seedLch.h + 60) % 360 }, 0.5)
  const neutralLch = { ...seedLch, c: Math.min(seedLch.c * 0.16, 0.022) }
  const neutral = toneFactory(neutralLch)
  const neutralVariantLch = { ...seedLch, c: Math.min(seedLch.c * 0.28, 0.035) }
  const neutralVariant = toneFactory(neutralVariantLch)

  const errorTones = toneFactory(hexToOklch(ERROR_SEED))
  const successTones = toneFactory(hexToOklch(SUCCESS_SEED))
  const warningTones = toneFactory(hexToOklch(WARNING_SEED))
  const infoTones = toneFactory(hexToOklch(INFO_SEED))

  const primary = tones(dark ? 80 : 40)
  const primaryContainer = tones(dark ? 30 : 90)
  const secondary = muted(dark ? 80 : 40)
  const secondaryContainer = muted(dark ? 30 : 90)
  const tertiaryColor = tertiary(dark ? 80 : 40)
  const tertiaryContainer = tertiary(dark ? 30 : 90)
  const surface = neutral(dark ? 6 : 98)
  const surfaceContainer = neutral(dark ? 12 : 94)
  const surfaceVariant = neutralVariant(dark ? 30 : 90)

  const scheme = {
    primary,
    onPrimary: ensureContrast(dark ? tones(20) : '#FFFFFF', primary),
    primaryContainer,
    onPrimaryContainer: ensureContrast(tones(dark ? 90 : 10), primaryContainer),
    secondary,
    onSecondary: ensureContrast(dark ? muted(20) : '#FFFFFF', secondary),
    secondaryContainer,
    onSecondaryContainer: ensureContrast(muted(dark ? 90 : 10), secondaryContainer),
    tertiary: tertiaryColor,
    onTertiary: ensureContrast(dark ? tertiary(20) : '#FFFFFF', tertiaryColor),
    tertiaryContainer,
    onTertiaryContainer: ensureContrast(tertiary(dark ? 90 : 10), tertiaryContainer),

    background: surface,
    onBackground: ensureContrast(neutral(dark ? 90 : 10), surface),
    surface,
    onSurface: ensureContrast(neutral(dark ? 90 : 10), surface),
    surfaceContainerLowest: neutral(dark ? 4 : 100),
    surfaceContainerLow: neutral(dark ? 10 : 96),
    surfaceContainer,
    surfaceContainerHigh: neutral(dark ? 17 : 92),
    surfaceContainerHighest: neutral(dark ? 22 : 90),
    surfaceVariant,
    onSurfaceVariant: ensureContrast(neutralVariant(dark ? 80 : 30), surfaceVariant),

    outline: ensureContrast(neutralVariant(dark ? 60 : 50), surface, MIN_UI_CONTRAST),
    outlineVariant: neutralVariant(dark ? 30 : 80),
    inverseSurface: neutral(dark ? 90 : 20),
    inverseOnSurface: ensureContrast(neutral(dark ? 20 : 95), neutral(dark ? 90 : 20)),
    inversePrimary: tones(dark ? 40 : 80),

    error: errorTones(dark ? 80 : 40),
    onError: ensureContrast(dark ? errorTones(20) : '#FFFFFF', errorTones(dark ? 80 : 40)),
    errorContainer: errorTones(dark ? 30 : 90),
    onErrorContainer: ensureContrast(errorTones(dark ? 90 : 10), errorTones(dark ? 30 : 90)),

    success: successTones(dark ? 80 : 40),
    onSuccess: ensureContrast(dark ? successTones(20) : '#FFFFFF', successTones(dark ? 80 : 40)),
    successContainer: successTones(dark ? 30 : 90),
    onSuccessContainer: ensureContrast(successTones(dark ? 90 : 10), successTones(dark ? 30 : 90)),

    warning: warningTones(dark ? 80 : 40),
    onWarning: ensureContrast(dark ? warningTones(20) : '#FFFFFF', warningTones(dark ? 80 : 40)),
    warningContainer: warningTones(dark ? 30 : 90),
    onWarningContainer: ensureContrast(warningTones(dark ? 90 : 10), warningTones(dark ? 30 : 90)),

    info: infoTones(dark ? 80 : 40),
    onInfo: ensureContrast(dark ? infoTones(20) : '#FFFFFF', infoTones(dark ? 80 : 40)),
    infoContainer: infoTones(dark ? 30 : 90),
    onInfoContainer: ensureContrast(infoTones(dark ? 90 : 10), infoTones(dark ? 30 : 90))
  }

  cache.set(key, scheme)
  return scheme
}

function kebabCase(value) {
  return value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
}

/**
 * CSS custom properties for a dynamically tinted subtree.
 *
 * - `decoration: 'container'` → the seed's container becomes the surface
 *   (expressive card: dashlets, highlight panels).
 * - `decoration: 'surface'` → tinted surface containers (elevated/outlined,
 *   page-level tint).
 * - `decoration: 'root'` → the full MD3 scheme untouched (app theme).
 *
 * All `--md-*` roles are provided, so nested buttons, chips, text and borders
 * resolve inside the tinted scheme instead of the app theme.
 */
export function colorSchemeVars(
  seed = DEFAULT_SEED_COLOR,
  { mode = 'light', decoration = 'container' } = {}
) {
  const scheme = createColorScheme(seed, { mode })
  const vars = {}
  for (const [role, value] of Object.entries(scheme)) vars[`--md-${kebabCase(role)}`] = value

  if (decoration === 'container') {
    const background = scheme.primaryContainer
    const foreground = scheme.onPrimaryContainer
    Object.assign(vars, {
      '--md-background': background,
      '--md-on-background': foreground,
      '--md-surface': background,
      '--md-on-surface': foreground,
      '--md-surface-variant': background,
      '--md-on-surface-variant': foreground,
      '--md-surface-container-lowest': background,
      '--md-surface-container-low': background,
      '--md-surface-container': background,
      '--md-surface-container-high': background,
      '--md-surface-container-highest': background,
      '--md-outline': foreground,
      // On a pastel card the seed's own secondary container has almost the
      // same tone as the card, so a selected chip would lose its shape. Use
      // the solid secondary role instead: visible container, AA text.
      '--md-secondary-container': scheme.secondary,
      '--md-on-secondary-container': scheme.onSecondary
    })
  } else if (decoration === 'surface') {
    Object.assign(vars, {
      '--md-background': scheme.background,
      '--md-surface': scheme.surfaceContainer
    })
  }

  return vars
}
