<template>
  <ZnColorInput
    v-if="isColor"
    :model-value="stringValue"
    :label="label"
    variant="outlined"
    @update:model-value="$emit('update:modelValue', $event)"
  />
  <ZnSwitch
    v-else-if="isBoolean"
    :model-value="Boolean(modelValue)"
    :label-right="label"
    @update:model-value="$emit('update:modelValue', $event)"
  />
  <ZnSelect
    v-else-if="type === 'multi-option'"
    :model-value="arrayValue"
    :options="optionOptions"
    :label="label"
    multiple
    variant="outlined"
    :placeholder="t('editor.fieldDefault')"
    @update:model-value="$emit('update:modelValue', $event)"
  />
  <ZnSelect
    v-else-if="type === 'single-option'"
    :model-value="stringValue"
    :options="optionOptions"
    :label="label"
    variant="outlined"
    :placeholder="t('editor.fieldDefault')"
    @update:model-value="$emit('update:modelValue', $event)"
  />
  <div v-else-if="isCurrency" class="default-currency">
    <ZnNumberInput
      :model-value="currencyValue.amount"
      :label="`${label} (${t('editor.fieldConfig.amount')})`"
      variant="outlined"
      @update:model-value="setCurrency({ amount: $event ?? 0 })"
    />
    <ZnSingleLineText
      :model-value="currencyValue.currency"
      :label="t('editor.fieldConfig.currencyCode')"
      variant="outlined"
      placeholder="USD"
      @update:model-value="setCurrency({ currency: $event })"
    />
  </div>
  <ZnNumberInput
    v-else-if="isNumeric"
    :model-value="numberValue"
    :label="label"
    variant="outlined"
    @update:model-value="$emit('update:modelValue', $event)"
  />
  <ZnMultilineText
    v-else-if="type === 'multi-line-text'"
    :model-value="stringValue"
    :label="label"
    variant="outlined"
    :rows="2"
    @update:model-value="$emit('update:modelValue', $event)"
  />
  <ZnSingleLineText
    v-else
    :model-value="stringValue"
    :label="label"
    variant="outlined"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script setup>
import { computed } from 'vue'
import {
  ZnColorInput,
  ZnMultilineText,
  ZnNumberInput,
  ZnSelect,
  ZnSingleLineText,
  ZnSwitch
} from '@zn-apps/ui-core'
import { useI18n } from 'vue-i18n'
import {
  isBooleanField,
  isColorField,
  isCurrencyField,
  isNumericField
} from '../../helpers/fieldKinds.js'

const props = defineProps({
  modelValue: { type: [String, Number, Boolean, Array, Object], default: '' },
  type: { type: String, required: true },
  options: { type: Array, default: () => [] },
  label: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue'])
const { t } = useI18n()

const isColor = computed(() => isColorField(props.type))
const isBoolean = computed(() => isBooleanField(props.type))
const isCurrency = computed(() => isCurrencyField(props.type))
const isNumeric = computed(() => isNumericField(props.type))

const stringValue = computed(() => {
  if (props.modelValue === null || props.modelValue === undefined) return ''
  return typeof props.modelValue === 'object' ? '' : String(props.modelValue)
})
const numberValue = computed(() => (props.modelValue === '' ? null : props.modelValue))
const arrayValue = computed(() => (Array.isArray(props.modelValue) ? props.modelValue.map(String) : []))
const currencyValue = computed(() => {
  const value = props.modelValue && typeof props.modelValue === 'object'
    ? props.modelValue
    : {}
  return { amount: value.amount ?? 0, currency: value.currency ?? 'USD' }
})
const optionOptions = computed(() =>
  (Array.isArray(props.options) ? props.options : [])
    .filter((option) => String(option?.value ?? '').trim() !== '')
    .map((option) => ({
      value: String(option.value),
      label: String(option.label || option.value)
    }))
)

function setCurrency(patch) {
  emit('update:modelValue', { ...currencyValue.value, ...patch })
}
</script>

<style scoped>
.default-currency {
  display: grid;
  grid-template-columns: 1fr 110px;
  gap: 8px;
}
</style>
