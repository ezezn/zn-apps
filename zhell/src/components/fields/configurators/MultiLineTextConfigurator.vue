<template>
  <div class="field-configurator">
    <FieldConfigGroup :title="t('editor.fieldConfig.behavior')">
      <ZnSwitch
        :model-value="Boolean(valueOf('behavior', 'richText', false))"
        :label-right="t('editor.fieldConfig.richText')"
        @update:model-value="set('behavior', 'richText', $event)"
      />
      <ZnNumberInput
        :model-value="nullableNumber('behavior', 'maxLength')"
        :label="t('editor.fieldConfig.maxLength')"
        :min="1"
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'maxLength', $event)"
      />
    </FieldConfigGroup>

    <FieldConfigGroup :title="t('editor.fieldConfig.validation')">
      <ZnSingleLineText
        :model-value="valueOf('validation', 'pattern', '')"
        :label="t('editor.fieldConfig.pattern')"
        variant="outlined"
        size="small"
        @update:model-value="set('validation', 'pattern', $event || null)"
      />
    </FieldConfigGroup>

    <FieldConfigGroup :title="t('editor.fieldConfig.visualization')">
      <ZnNumberInput
        :model-value="valueOf('visualization', 'rows', 3)"
        :label="t('editor.fieldConfig.rows')"
        :min="1"
        variant="outlined"
        size="small"
        @update:model-value="set('visualization', 'rows', $event ?? 1)"
      />
      <ZnSelect
        :model-value="valueOf('visualization', 'span', 2)"
        :options="spanOptions"
        :label="t('editor.fieldConfig.span')"
        variant="outlined"
        size="small"
        @update:model-value="set('visualization', 'span', $event)"
      />
    </FieldConfigGroup>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ZnNumberInput, ZnSelect, ZnSingleLineText, ZnSwitch } from '@zn-apps/ui-core'
import { useI18n } from 'vue-i18n'
import { useFieldConfigurator } from '../../../composables/useFieldConfig.js'
import FieldConfigGroup from '../FieldConfigGroup.vue'

const props = defineProps({
  type: { type: String, required: true },
  modelValue: { type: Object, default: () => ({}) },
  lists: { type: Array, default: () => [] },
  documentTypes: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue'])
const { t } = useI18n()
const { config, valueOf, set } = useFieldConfigurator(props, emit)

const spanOptions = computed(() => [
  { value: 1, label: t('editor.fieldConfig.span1') },
  { value: 2, label: t('editor.fieldConfig.span2') }
])

function nullableNumber(group, key) {
  const value = config.value?.[group]?.[key]
  return value === null || value === undefined || value === '' ? null : value
}
</script>
