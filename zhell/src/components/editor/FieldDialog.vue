<template>
  <ZnDialog
    :model-value="modelValue"
    :title="title"
    max-width="620px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="field-form">
      <ZnSingleLineText
        v-model="draft.label"
        :label="t('editor.fieldLabel')"
        variant="outlined"
        required
        :error="errors.label ? t(errors.label) : ''"
      />

      <ZnSingleLineText
        v-model="draft.key"
        :label="t('editor.fieldKey')"
        variant="outlined"
        :hint="t('editor.fieldKeyHint')"
        :error="errors.key ? t(errors.key) : ''"
      />

      <ZnSelect
        :model-value="draft.type"
        :label="t('editor.fieldType')"
        :options="typeOptions"
        variant="outlined"
        @update:model-value="setType"
      />

      <ZnSwitch v-model="draft.required" :label-right="t('editor.fieldRequired')" />

      <ZnColorInput
        v-if="isColorType"
        v-model="draft.defaultValue"
        :label="t('editor.fieldDefault')"
        variant="outlined"
      />
      <ZnSwitch
        v-else-if="isBooleanType"
        v-model="draft.defaultValue"
        :label-right="t('editor.fieldDefault')"
      />
      <ZnSingleLineText
        v-else
        v-model="draft.defaultValue"
        :label="t('editor.fieldDefault')"
        variant="outlined"
      />

      <template v-if="hasOptions">
        <ZnMultilineText
          v-model="draft.optionsText"
          :label="t('editor.fieldOptions')"
          variant="outlined"
          :rows="4"
          :hint="t('editor.fieldOptionsHint')"
          :error="errors.options ? t(errors.options) : ''"
        />
      </template>
    </div>

    <template #actions>
      <ZnButton variant="text" @click="close">{{ t('common.cancel') }}</ZnButton>
      <ZnButton variant="filled" @click="submit">{{ t('common.save') }}</ZnButton>
    </template>
  </ZnDialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import {
  ZnButton,
  ZnColorInput,
  ZnDialog,
  ZnMultilineText,
  ZnSelect,
  ZnSingleLineText,
  ZnSwitch
} from '@zn-apps/ui-core'
import { FieldTypes } from '@zn-apps/ui-data-core'
import { i18n } from '../../i18n/index.js'
import {
  FIELD_KEY_PATTERN,
  OPTION_FIELD_TYPES,
  RESERVED_FIELD_KEYS,
  SUPPORTED_ATTRIBUTE_TYPES,
  OPTION_ATTRIBUTE_TYPES,
  formatOptionsText,
  parseOptionsText,
  sanitizeFieldKey,
  getAttributeTypeConfig,
  normalizeAttributeConfig
} from '../../helpers/spec.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  /** Campo existente al editar; `null` al crear. */
  field: { type: Object, default: null },
  type: { type: Object, required: true }
})

const emit = defineEmits(['update:modelValue', 'submit'])
const t = (...args) => i18n.global.t(...args)

const draft = reactive({
  key: '',
  label: '',
  type: 'single-line-text',
  required: false,
  defaultValue: '',
  optionsText: '',
  config: {}
})
const errors = ref({})

const title = computed(() =>
  props.field ? t('editor.editField') : t('editor.addField')
)

const typeOptions = computed(() =>
  SUPPORTED_ATTRIBUTE_TYPES.map((value) => ({
    value,
    label: t(`editor.fieldTypes.${value}`)
  }))
)

const hasOptions = computed(() =>
  OPTION_ATTRIBUTE_TYPES.includes(draft.type) || OPTION_FIELD_TYPES.includes(draft.type)
)

const isBooleanType = computed(() =>
  draft.type === FieldTypes.SWITCH || draft.type === FieldTypes.CHECKBOX
)

const isColorType = computed(() => draft.type === 'color')

const isAttributeType = computed(() => SUPPORTED_ATTRIBUTE_TYPES.includes(draft.type))

watch(
  () => [props.modelValue, props.field],
  ([open]) => {
    if (!open) return
    errors.value = {}
    if (props.field) {
      // Attribute type field editing
      if (props.field.type && SUPPORTED_ATTRIBUTE_TYPES.includes(props.field.type)) {
        draft.key = props.field.key
        draft.label = props.field.label
        draft.type = props.field.type
        draft.required = Boolean(props.field.required)
        draft.config = props.field.config || {}
        draft.defaultValue = props.field.defaultValue !== undefined ? props.field.defaultValue : getAttributeTypeConfig(props.field.type)?.default ?? ''
        draft.optionsText = formatOptionsText(props.field.options)
      } else {
        const boolean = props.field.type === FieldTypes.SWITCH || props.field.type === FieldTypes.CHECKBOX
        draft.key = props.field.key
        draft.label = props.field.label
        draft.type = props.field.type
        draft.required = Boolean(props.field.required)
        draft.defaultValue = boolean ? Boolean(props.field.defaultValue) : String(props.field.defaultValue ?? '')
        draft.optionsText = formatOptionsText(props.field.options)
      }
    } else {
      draft.key = ''
      draft.label = ''
      draft.type = 'single-line-text'
      draft.required = false
      const initialConfig = getAttributeTypeConfig('single-line-text')
      draft.config = initialConfig || {}
      draft.defaultValue = initialConfig?.default ?? ''
      draft.optionsText = ''
    }
  },
  { immediate: true }
)

function setType(value) {
  const wasBoolean = isBooleanType.value
  draft.type = value
  const nowBoolean = value === FieldTypes.SWITCH || value === FieldTypes.CHECKBOX
  if (nowBoolean && !wasBoolean) draft.defaultValue = false
  if (!nowBoolean && wasBoolean) draft.defaultValue = ''
  if (errors.value.options) errors.value = { ...errors.value, options: '' }

  // Reset config and default value to the defaults of the selected attribute type
  if (SUPPORTED_ATTRIBUTE_TYPES.includes(value)) {
    draft.config = normalizeAttributeConfig(value)
    draft.defaultValue = getAttributeTypeConfig(value)?.default ?? ''
  }
}

function close() {
  emit('update:modelValue', false)
}

function submit() {
  const nextErrors = {}
  const key = sanitizeFieldKey(draft.key || draft.label)
  const label = String(draft.label ?? '').trim()

  if (!key) nextErrors.key = 'errors.keyRequired'
  else if (!FIELD_KEY_PATTERN.test(key)) nextErrors.key = 'errors.keyFormat'
  else if (RESERVED_FIELD_KEYS.includes(key)) nextErrors.key = 'errors.keyReserved'
  else if ((props.type.fields ?? []).some((field) => field.key === key && field.key !== props.field?.key)) {
    nextErrors.key = 'errors.keyDuplicate'
  }
  if (!label) nextErrors.label = 'errors.labelRequired'

  const options = hasOptions.value ? parseOptionsText(draft.optionsText) : []
  if (hasOptions.value && options.length === 0) nextErrors.options = 'errors.optionsRequired'

  errors.value = nextErrors
  if (Object.keys(nextErrors).length > 0) return

  let defaultValue
  if (draft.type === FieldTypes.SWITCH || draft.type === FieldTypes.CHECKBOX) {
    defaultValue = Boolean(draft.defaultValue)
  } else if (draft.type === 'number' || draft.type === FieldTypes.NUMBER) {
    defaultValue = String(draft.defaultValue ?? '').trim() === '' ? '' : Number(draft.defaultValue)
  } else if (draft.type === 'multi-option') {
    defaultValue = Array.isArray(draft.defaultValue) ? draft.defaultValue.map(String) : []
  } else if (draft.type === 'currency') {
    defaultValue = draft.defaultValue && typeof draft.defaultValue === 'object' ? draft.defaultValue : { amount: 0, currency: 'USD' }
  } else {
    defaultValue = String(draft.defaultValue ?? '')
  }

  emit('submit', {
    key,
    label,
    type: draft.type,
    required: Boolean(draft.required),
    defaultValue,
    options,
    config: draft.config
  })
  close()
}
</script>

<style scoped>
.field-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
