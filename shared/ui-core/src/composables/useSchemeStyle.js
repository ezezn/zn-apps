import { computed, inject } from 'vue'
import { useThemeMode } from './useThemeMode.js'
import { schemeVars, schemeRegistryKey, SCHEME_VARIANTS } from '../theme/scheme.js'

/**
 * Style binding for a component tinted with a named `scheme` or a custom
 * `color`. The generated `--md-*` variables are set on the component root and
 * inherit through the CSS cascade to every descendant control.
 *
 * Named schemes resolve against the registry published by `ZnApp`, so an app
 * can redefine `success`, `warning`, `error`… for the whole tree.
 *
 * @param {() => { scheme?: string, color?: string, decoration?: 'container' | 'surface' }} resolve
 */
export function useSchemeStyle(resolve) {
  const { mode } = useThemeMode()
  const registry = inject(schemeRegistryKey, null)

  return computed(() => {
    const options = typeof resolve === 'function' ? resolve() : resolve
    return schemeVars({
      scheme: options?.scheme,
      color: options?.color,
      decoration: options?.decoration ?? 'surface',
      mode: mode.value,
      seeds: registry?.value ?? SCHEME_VARIANTS
    })
  })
}
