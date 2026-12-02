import { computed, ref } from 'vue'
import { i18n, settings } from '../i18n/index.js'
import { CURRENCY_CODES, DEFAULT_CURRENCY } from '../helpers/currencies.js'
import { CURRENCY_DISPLAY, formatMoney, formatSignedMoney } from '../helpers/money.js'

const currencyRef = ref(
  CURRENCY_CODES.includes(settings.currency) ? settings.currency : DEFAULT_CURRENCY
)

const displayRef = ref(
  settings.currencyDisplay === CURRENCY_DISPLAY.SYMBOL
    ? CURRENCY_DISPLAY.SYMBOL
    : CURRENCY_DISPLAY.CODE
)

/** Updates the app-wide default currency and persists it in settings. */
export function setCurrencyPreference(value) {
  if (!CURRENCY_CODES.includes(value)) return
  currencyRef.value = value
  settings.currency = value
}

/** How every amount shows its currency: code after or symbol before. */
export function setCurrencyDisplayPreference(value) {
  if (!Object.values(CURRENCY_DISPLAY).includes(value)) return
  displayRef.value = value
  settings.currencyDisplay = value
}

export function useMoney() {
  const locale = computed(() => i18n.global.locale.value)
  const currency = computed(() => currencyRef.value)
  const currencyDisplay = computed(() => displayRef.value)

  /** `currency` overrides the default, e.g. the currency of an account. */
  const money = (value, currencyCode = null) =>
    formatMoney(value, locale.value, currencyCode || currencyRef.value, displayRef.value)

  const signedMoney = (value, currencyCode = null) =>
    formatSignedMoney(value, locale.value, currencyCode || currencyRef.value, displayRef.value)

  /** Currency assigned to an account, falling back to the app default. */
  const currencyFor = (account) =>
    CURRENCY_CODES.includes(account?.currency) ? account.currency : currencyRef.value

  return {
    money,
    signedMoney,
    currencyFor,
    locale,
    currency,
    defaultCurrency: currency,
    currencyDisplay
  }
}
