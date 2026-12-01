/**
 * MD3 roles shown by the color token table, in display order.
 * The label doubles as the CSS variable suffix: `Primary` → `--md-primary`.
 */
export const SCHEME_ROLES = [
  ['primary', 'Primary'],
  ['onPrimary', 'on-primary'],
  ['primaryContainer', 'Primary container'],
  ['onPrimaryContainer', 'on-primary-container'],
  ['secondary', 'Secondary'],
  ['secondaryContainer', 'Secondary container'],
  ['onSecondaryContainer', 'on-secondary-container'],
  ['tertiary', 'Tertiary'],
  ['tertiaryContainer', 'Tertiary container'],
  ['onTertiaryContainer', 'on-tertiary-container'],
  ['surface', 'Surface'],
  ['onSurface', 'on-surface'],
  ['surfaceContainerLowest', 'Surface container lowest'],
  ['surfaceContainerLow', 'Surface container low'],
  ['surfaceContainer', 'Surface container'],
  ['surfaceContainerHigh', 'Surface container high'],
  ['surfaceContainerHighest', 'Surface container highest'],
  ['surfaceVariant', 'Surface variant'],
  ['onSurfaceVariant', 'on-surface-variant'],
  ['outline', 'Outline'],
  ['outlineVariant', 'Outline variant'],
  ['error', 'Error'],
  ['onError', 'on-error'],
  ['errorContainer', 'Error container'],
  ['onErrorContainer', 'on-error-container'],
  ['success', 'Success'],
  ['onSuccess', 'on-success'],
  ['successContainer', 'Success container'],
  ['onSuccessContainer', 'on-success-container'],
  ['warning', 'Warning'],
  ['onWarning', 'on-warning'],
  ['warningContainer', 'Warning container'],
  ['onWarningContainer', 'on-warning-container'],
  ['info', 'Info'],
  ['onInfo', 'on-info'],
  ['infoContainer', 'Info container'],
  ['onInfoContainer', 'on-info-container']
]

export function cssVarFor(role) {
  return `--md-${role[1].toLowerCase()}`
}

/**
 * Reads the tokens a theme class actually resolves to. A probe is appended to
 * `<html>` (not `<body>`) so the light table keeps the `:root` values even when
 * the app is in dark mode, and the dark probe gets `.zn-theme-dark` from
 * `global.css`. Returns `null` when the stylesheet is not available.
 */
export function readCssScheme(themeClass) {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') return null

  const probe = document.createElement('div')
  probe.className = themeClass
  probe.setAttribute('aria-hidden', 'true')
  probe.style.cssText =
    'position:absolute;left:-9999px;top:0;width:1px;height:1px;pointer-events:none;'

  document.documentElement.appendChild(probe)
  const computed = getComputedStyle(probe)
  const scheme = {}
  for (const role of SCHEME_ROLES) {
    const value = computed.getPropertyValue(cssVarFor(role)).trim()
    if (value) scheme[role[0]] = value
  }
  probe.remove()

  return Object.keys(scheme).length ? scheme : null
}
