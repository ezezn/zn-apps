<template>
  <ZnRow padding="0" gap="8px" align="start">
    <ZnNumberInput
      class="zn-currency-input__amount"
      :model-value="amount"
      :label="label"
      :error="error"
      :hint="hint"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :variant="variant"
      :size="size"
      @update:model-value="setAmount"
    />
    <ZnSingleLineText
      class="zn-currency-input__code"
      :model-value="currency"
      :label="currencyLabel"
      :disabled="disabled"
      :readonly="readonly"
      :variant="variant"
      :size="size"
      placeholder="USD"
      @update:model-value="setCurrency"
    />
  </ZnRow>
</template>

<script setup>
import { computed } from 'vue'
import { ZnNumberInput, ZnRow, ZnSingleLineText } from '@zn-apps/ui-core'

const props = defineProps({
  /** Importe con la forma `{ amount, currency }`. */
  modelValue: { type: Object, default: null },
  label: { type: String, default: '' },
  currencyLabel: { type: String, default: 'Currency' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  currency: { type: String, default: 'USD' },
  disabled: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  variant: {
    type: String,
    default: 'outlined',
    validator: (value) => ['outlined', 'filled'].includes(value)
  },
  size: {
    type: String,
    default: 'medium',
    validator: (value) => ['xsmall', 'small', 'medium', 'large'].includes(value)
  }
})

const emit = defineEmits(['update:modelValue'])

const amount = computed(() => {
  const value = props.modelValue?.amount
  if (value === '' || value === undefined) return null
  return value
})

const currency = computed(() => props.modelValue?.currency || props.currency || 'USD')

function emitValue(patch) {
  emit('update:modelValue', {
    amount: props.modelValue?.amount ?? 0,
    currency: currency.value,
    ...patch
  })
}

function setAmount(value) {
  emitValue({ amount: value ?? 0 })
}

function setCurrency(value) {
  emitValue({ currency: String(value ?? '').trim().toUpperCase() || props.currency })
}
</script>

<style scoped>
.zn-currency-input__amount {
  flex: 1 1 auto;
  min-width: 0;
}

.zn-currency-input__code {
  flex: 0 0 96px;
  width: 96px;
}
</style>
