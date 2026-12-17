import { createI18n } from 'vue-i18n'
import { createSettings } from '@zn-apps/settings-core'
import { messages as common } from './messages/common.js'
import { messages as home } from './messages/home.js'
import { messages as editor } from './messages/editor.js'
import { messages as executor } from './messages/executor.js'

/** Un módulo de mensajes por sección + `common`; fusión superficial por locale. */
function mergeMessages(modules) {
  const messages = { en: {}, es: {} }
  for (const module of modules) {
    for (const locale of ['en', 'es']) Object.assign(messages[locale], module[locale])
  }
  return messages
}

export const messages = mergeMessages([common, home, editor, executor])

export function systemLocale() {
  const language = typeof navigator !== 'undefined' ? navigator.language : ''
  return language.toLowerCase().split('-')[0] === 'es' ? 'es' : 'en'
}

export const settings = createSettings({ namespace: 'zhell' })
settings.define({
  i18n: {
    useSystem: true,
    locale: null
  },
  theme: {
    preference: 'system'
  },
  user: {
    id: 'local',
    name: 'Usuario local',
    role: 'admin'
  },
  users: []
})

export function resolveInitialLocale() {
  const fallback = systemLocale()
  const configured = settings.i18n?.locale
  if (configured === 'es' || configured === 'en') return configured
  return fallback
}

export const initialLocale = resolveInitialLocale()
export const i18n = createI18n({ legacy: false, locale: initialLocale, fallbackLocale: 'es', messages })
