<template>
  <ZnDialog
    :model-value="modelValue"
    :title="t('scheduled.payTitle')"
    max-width="520px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <ZnAlert
      v-if="accounts.length === 0"
      class="payment-dialog__alert"
      variant="warning"
      :model-value="true"
      :dismissible="false"
    >
      {{ t('accounts.noneHint') }}
    </ZnAlert>

    <p class="payment-dialog__hint">{{ t('scheduled.payHint') }}</p>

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
        {{ t('scheduled.pay') }}
      </ZnButton>
    </template>
  </ZnDialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ZnAlert, ZnButton, ZnDialog } from '@zn-apps/ui-core'
import { ZnDataForm } from '@zn-apps/ui-data-form'
import { i18n } from '../i18n/index.js'
import { paymentFormSchema } from '../data/payment-schema.js'
import { todayISO } from '../helpers/dates.js'
import { TRANSACTION_TYPES } from '../helpers/transactions.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  scheduled: { type: Object, default: null },
  accounts: { type: Array, default: () => [] },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const t = (...args) => i18n.global.t(...args)

const formRef = ref(null)
const draft = ref({ amount: null, date: todayISO(), accountId: null })
const errors = ref({})

const transfer = computed(() => props.scheduled?.type === TRANSACTION_TYPES.TRANSFER)

const schema = computed(() =>
  paymentFormSchema({ t, errors: errors.value, accounts: props.accounts, transfer: transfer.value })
)

watch(
  () => [props.modelValue, props.scheduled],
  ([open]) => {
    if (!open) return
    draft.value = {
      amount: props.scheduled?.approximateAmount ?? null,
      date: todayISO(),
      accountId: props.scheduled?.accountId ?? props.accounts[0]?.id ?? null
    }
    errors.value = {}
  },
  { immediate: true }
)

function onChange(_value, path) {
  if (errors.value[path]) errors.value = { ...errors.value, [path]: '' }
}

function handleSave(value) {
  const amount = Number(value.amount)
  errors.value = {
    amount: amount > 0 ? '' : t('errors.amount'),
    date: value.date ? '' : t('errors.date'),
    accountId: value.accountId ? '' : t('errors.account')
  }
  if (Object.values(errors.value).some(Boolean)) return
  emit('submit', {
    amount,
    date: value.date,
    accountId: Number(value.accountId)
  })
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.payment-dialog__alert {
  margin: 0 0 16px;
}

.payment-dialog__hint {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}
</style>
