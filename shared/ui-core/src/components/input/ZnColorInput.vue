<template>
  <ZnFieldShell
    :label="label"
    :hint="hint"
    :error="error"
    :disabled="disabled"
    :focused="isFocused"
    :filled="true"
    :float-label="true"
    :required="required"
    :for-id="fieldId"
    :variant="variant"
    :size="size"
  >
    <template #leading>
      <span class="zn-color-input__well" :style="{ backgroundColor: currentColor }">
        <input
          ref="pickerRef"
          class="zn-color-input__native"
          type="color"
          :value="currentColor"
          :disabled="disabled"
          :aria-label="swatchLabel"
          tabindex="-1"
          @input="onPickerInput"
        />
      </span>
    </template>

    <input
      :id="fieldId"
      ref="inputRef"
      class="zn-color-input__hex"
      type="text"
      inputmode="text"
      autocomplete="off"
      spellcheck="false"
      :value="draft"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :aria-invalid="error ? 'true' : 'false'"
      :aria-describedby="hint || error ? `${fieldId}-supporting` : undefined"
      @input="onHexInput"
      @focus="onFocus"
      @blur="onBlur"
    />
  </ZnFieldShell>
</template>

<script setup>
import { computed, ref, useId, watch } from 'vue'
import ZnFieldShell from './ZnFieldShell.vue'
import { parseColor } from '../../theme/colorScheme.js'

/**
 * ZnColorInput — campo MD3 para elegir un color.
 *
 * Muestra un pozo de color (input nativo `type="color"`) y una entrada de texto
 * hexadecimal. Emite sólo hexadecimales válidos (`#RRGGBB`), por lo que el
 * valor puede pasarse directamente a `ZnCard :color` / `ZnApp :color` o a
 * `createColorScheme`.
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: 'Color' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  /** Texto accesible del pozo de color; por defecto usa `label`. */
  swatchLabel: { type: String, default: '' },
  placeholder: { type: String, default: '#6750A4' },
  disabled: { type: Boolean, default: false },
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

const emit = defineEmits(['update:modelValue', 'focus', 'blur'])

const uid = useId()
const fieldId = `zn-color-${uid}`
const inputRef = ref(null)
const pickerRef = ref(null)
const isFocused = ref(false)
const draft = ref('')

const currentColor = computed(() => toHex(props.modelValue) || '#000000')
const accessibleSwatchLabel = computed(() => props.swatchLabel || props.label || 'Color')

watch(
  () => props.modelValue,
  (value) => {
    const hex = toHex(value)
    if (hex) draft.value = hex
  },
  { immediate: true }
)

function toHex(value) {
  const rgb = parseColor(value)
  if (!rgb) return ''
  const channel = (number) =>
    Math.max(0, Math.min(255, Math.round(number))).toString(16).padStart(2, '0')
  return `#${channel(rgb.r)}${channel(rgb.g)}${channel(rgb.b)}`.toUpperCase()
}

function emitIfValid(value) {
  const hex = toHex(value)
  if (hex) emit('update:modelValue', hex)
  return Boolean(hex)
}

function onPickerInput(event) {
  const hex = toHex(event.target.value)
  if (!hex) return
  draft.value = hex
  emit('update:modelValue', hex)
}

function onHexInput(event) {
  draft.value = event.target.value
  emitIfValid(draft.value)
}

function onFocus(event) {
  isFocused.value = true
  emit('focus', event)
}

function onBlur(event) {
  isFocused.value = false
  draft.value = toHex(props.modelValue)
  emit('blur', event)
}

defineExpose({ focus: () => inputRef.value?.focus(), inputRef, pickerRef })
</script>

<style scoped>
.zn-color-input__well {
  position: relative;
  display: inline-flex;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 24%, transparent);
  overflow: hidden;
  flex: none;
}

.zn-color-input__native {
  position: absolute;
  inset: -6px;
  width: calc(100% + 12px);
  height: calc(100% + 12px);
  padding: 0;
  border: 0;
  opacity: 0;
  cursor: pointer;
}

.zn-color-input__native:disabled {
  cursor: not-allowed;
}

.zn-color-input__hex {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.zn-color-input__hex::placeholder {
  color: var(--md-on-surface-variant);
  text-transform: none;
}
</style>
