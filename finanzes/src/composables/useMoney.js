import { computed, ref } from 'vue'
import { i18n, settings } from '../i18n/index.js'
import { formatMoney, formatSignedMoney } from '../helpers/money.js'

const VALID_CURRENCIES = ['USD', 'ARS', 'EUR', 'MXN']

const currencyRef = ref(
  VALID_CURRENCIES.includes(settings.currency) ? settings.currency : 'USD'
)

/** Updates the app-wide currency and persists it in settings. */
export function setCurrencyPreference(value) {
  if (!VALID_CURRENCIES.includes(value)) return
  currencyRef.value = value
  settings.currency = value
}

export function useMoney() {
  const locale = computed(() => i18n.global.locale.value)
  const currency = computed(() => currencyRef.value)

  const money = (value) => formatMoney(value, locale.value, currency.value)
  const signedMoney = (value) => formatSignedMoney(value, locale.value, currency.value)

  return { money, signedMoney, locale, currency }
}
