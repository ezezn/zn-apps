<template>
  <ZnDialog
    :model-value="modelValue"
    :title="transaction ? t('transactions.editTitle') : t('transactions.newTitle')"
    max-width="640px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <ZnAlert
      v-if="accounts.length === 0"
      class="transaction-dialog__alert"
      variant="warning"
      :model-value="true"
      :dismissible="false"
    >
      {{ t('accounts.noneHint') }}
    </ZnAlert>

    <p v-if="transferHint" class="transaction-dialog__hint">{{ t('transactions.amountHint') }}</p>

    <ZnDataForm
      ref="formRef"
      v-model="draft"
      :schema="schema"
      :show-actions="false"
      @change="onChange"
      @save="handleSave"
    />

    <template #actions>
      <ZnButton variant="text" :disabled="saving" @click="close">{{ t('common.cancel') }}</ZnButton>
      <ZnButton variant="filled" :disabled="saving" @click="formRef?.save()">
        {{ t('common.save') }}
      </ZnButton>
    </template>
  </ZnDialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ZnAlert, ZnButton, ZnDialog } from '@zn-apps/ui-core'
import { ZnDataForm } from '@zn-apps/ui-data-form'
import { clone } from '@zn-apps/ui-data-core'
import { i18n, settings } from '../i18n/index.js'
import { useMoney } from '../composables/useMoney.js'
import { transactionFormSchema } from '../data/transaction-schema.js'
import {
  TRANSACTION_TYPES,
  createTransactionDraft,
  exchangeRateOf,
  normalizeTransaction,
  validateTransaction
} from '../helpers/transactions.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  /** `null` → create; otherwise the transaction being edited. */
  transaction: { type: Object, default: null },
  /** Fixed type from a shortcut; hides the field when set. */
  type: { type: String, default: null },
  /** Fixed account from the current view; hides and disables the field. */
  accountId: { type: Number, default: null },
  accounts: { type: Array, default: () => [] },
  registeredBy: { type: Number, default: null },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const t = (...args) => i18n.global.t(...args)
const { currencyFor } = useMoney()

const formRef = ref(null)
const draft = ref(createTransactionDraft())
const errors = ref({})
/** Live type of the form; drives which account fields are visible. */
const currentType = ref(TRANSACTION_TYPES.DEBIT)

const transferHint = computed(() => currentType.value === TRANSACTION_TYPES.TRANSFER)

function accountFor(id) {
  return props.accounts.find((account) => Number(account.id) === Number(id)) || null
}

const originCurrency = computed(() => (draft.value.originAccountId
  ? currencyFor(accountFor(draft.value.originAccountId))
  : null))
const destinationCurrency = computed(() => (draft.value.destinationAccountId
  ? currencyFor(accountFor(draft.value.destinationAccountId))
  : null))

/** Only a cross-currency transfer needs a conversion coefficient. */
const needsExchangeRate = computed(
  () =>
    transferHint.value
    && Boolean(originCurrency.value)
    && Boolean(destinationCurrency.value)
    && originCurrency.value !== destinationCurrency.value
)

const schema = computed(() =>
  transactionFormSchema({
    t,
    errors: errors.value,
    accounts: props.accounts,
    type: currentType.value,
    lockedType: props.type,
    lockedAccountId: props.accountId,
    showExchangeRate: needsExchangeRate.value,
    originCurrency: originCurrency.value,
    destinationCurrency: destinationCurrency.value
  })
)

function exchangeRateKey(origin, destination) {
  return `${origin}:${destination}`
}

/** Preloads the last rate used for this currency pair and direction. */
function syncExchangeRate(value = draft.value) {
  const origin = value.originAccountId ? currencyFor(accountFor(value.originAccountId)) : null
  const destination = value.destinationAccountId
    ? currencyFor(accountFor(value.destinationAccountId))
    : null
  if (!origin || !destination || origin === destination) return

  const remembered = settings.exchangeRates?.[exchangeRateKey(origin, destination)]
  draft.value = { ...value, exchangeRate: remembered || 1 }
}

watch(
  () => [props.modelValue, props.transaction, props.type, props.accountId],
  ([open]) => {
    if (!open) return
    draft.value = props.transaction
      ? normalizeTransaction(clone(props.transaction))
      : createTransactionDraft({
          type: props.type || TRANSACTION_TYPES.DEBIT,
          accountId: props.accountId,
          registeredBy: props.registeredBy
        })
    currentType.value = draft.value.type
    errors.value = {}
    draft.value = {
      ...draft.value,
      exchangeRate: exchangeRateOf(props.transaction || draft.value)
    }
  },
  { immediate: true }
)

/** The form keeps its own draft; only the visible field set and errors react. */
function onChange(value, path) {
  if (path === 'type') currentType.value = value.type
  if (path === 'originAccountId' || path === 'destinationAccountId' || path === 'type') {
    syncExchangeRate(value)
  }
  if (errors.value[path]) errors.value = { ...errors.value, [path]: '' }
}

function handleSave(value) {
  const transaction = normalizeTransaction(value)
  const invalid = validateTransaction(transaction)
  const rateInvalid = needsExchangeRate.value && !(Number(transaction.exchangeRate) > 0)
  errors.value = {
    amount: invalid.amount ? t('errors.amount') : '',
    date: invalid.date ? t('errors.date') : '',
    description: invalid.description ? t('errors.required') : '',
    accountId: invalid.accountId ? t('errors.account') : '',
    originAccountId: invalid.originAccountId ? t('errors.account') : '',
    exchangeRate: rateInvalid ? t('errors.exchangeRate') : '',
    destinationAccountId: invalid.destinationAccountId
      ? transaction.originAccountId === transaction.destinationAccountId
        ? t('errors.sameAccount')
        : t('errors.destination')
      : ''
  }
  if (Object.values(invalid).some(Boolean) || rateInvalid) return

  if (needsExchangeRate.value) {
    const key = exchangeRateKey(originCurrency.value, destinationCurrency.value)
    settings.exchangeRates = {
      ...(settings.exchangeRates || {}),
      [key]: transaction.exchangeRate
    }
  } else if (transferHint.value) {
    transaction.exchangeRate = 1
  }

  emit('submit', transaction)
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.transaction-dialog__alert {
  margin: 0 0 16px;
}

.transaction-dialog__hint {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}
</style>
