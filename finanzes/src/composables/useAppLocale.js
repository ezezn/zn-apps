import { computed, ref } from 'vue'
import { i18n, settings, systemLocale } from '../i18n/index.js'

const useSystem = ref(settings.i18n.useSystem ?? settings.i18n.locale === null)

/**
 * Locale preference: `settings.i18n.locale` → system base → `en`.
 * Keeps `vue-i18n` and `settings-core` in sync.
 */
export function useAppLocale() {
  const locale = computed(() => i18n.global.locale.value)

  function setUseSystem(value) {
    useSystem.value = Boolean(value)
    settings.i18n.useSystem = Boolean(value)
    if (value) i18n.global.locale.value = systemLocale()
  }

  function setLocale(value) {
    if (value !== 'en' && value !== 'es') return
    settings.i18n.locale = value
    settings.i18n.useSystem = false
    useSystem.value = false
    i18n.global.locale.value = value
  }

  return { useSystem, locale, setUseSystem, setLocale }
}
