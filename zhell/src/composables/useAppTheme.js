import { ref } from 'vue'
import { settings } from '../i18n/index.js'

const VALID_PREFERENCES = ['system', 'light', 'dark']
const stored = settings.theme?.preference

const preference = ref(VALID_PREFERENCES.includes(stored) ? stored : 'system')

/**
 * Preferencia de tema compartida por `ZnApp` (mode). `system` se delega a
 * `ZnApp`, que sigue `prefers-color-scheme`.
 */
export function useAppTheme() {
  function setPreference(value) {
    if (!VALID_PREFERENCES.includes(value)) return
    preference.value = value
    settings.theme.preference = value
  }

  return { preference, setPreference }
}
