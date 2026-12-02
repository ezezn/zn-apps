import { createI18n } from 'vue-i18n'
import { createSettings } from '@zn-apps/settings-core'
import { messages as common } from './messages/common.js'
import { messages as shell } from './messages/shell.js'
import { messages as users } from './messages/users.js'
import { messages as home } from './messages/home.js'
import { messages as transactions } from './messages/transactions.js'
import { messages as accounts } from './messages/accounts.js'
import { messages as scheduled } from './messages/scheduled.js'
import { messages as settingsMessages } from './messages/settings.js'

/**
 * One messages module per page/section plus a shared `common` one. Merging is
 * shallow on purpose: each module owns its top-level namespaces, so two
 * sections never overwrite each other's keys.
 */
function mergeMessages(modules) {
  const messages = { en: {}, es: {} }
  for (const module of modules) {
    for (const locale of ['en', 'es']) Object.assign(messages[locale], module[locale])
  }
  return messages
}

export const messages = mergeMessages([
  common,
  shell,
  users,
  home,
  transactions,
  accounts,
  scheduled,
  settingsMessages
])

export function systemLocale() {
  const language = typeof navigator !== 'undefined' ? navigator.language : ''
  return language.toLowerCase().split('-')[0] === 'es' ? 'es' : 'en'
}

export const settings = createSettings({ namespace: 'finanzes' })
settings.define({
  i18n: {
    useSystem: true,
    locale: null
  },
  theme: {
    preference: 'system'
  },
  activeUserId: null,
  currency: 'USD',
  currencyDisplay: 'code',
  exchangeRates: {}
})

export function resolveInitialLocale() {
  const useSystem = settings.i18n.useSystem ?? (settings.i18n.locale === null)
  if (useSystem) return systemLocale()
  const configured = settings.i18n.locale
  return configured === 'es' || configured === 'en' ? configured : systemLocale()
}

export const initialLocale = resolveInitialLocale()
export const i18n = createI18n({ legacy: false, locale: initialLocale, fallbackLocale: 'en', messages })
