<template>
  <div class="field-configurator">
    <FieldConfigGroup :title="t('editor.fieldConfig.behavior')">
      <ZnSwitch
        :model-value="Boolean(valueOf('behavior', 'integer', false))"
        :label-right="t('editor.fieldConfig.integer')"
        @update:model-value="set('behavior', 'integer', $event)"
      />
      <ZnSwitch
        :model-value="Boolean(valueOf('behavior', 'negative', true))"
        :label-right="t('editor.fieldConfig.negative')"
        @update:model-value="set('behavior', 'negative', $event)"
      />
      <ZnNumberInput
        :model-value="nullableNumber('min')"
        :label="t('editor.fieldConfig.min')"
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'min', $event)"
      />
      <ZnNumberInput
        :model-value="nullableNumber('max')"
        :label="t('editor.fieldConfig.max')"
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'max', $event)"
      />
    </FieldConfigGroup>

    <FieldConfigGroup :title="t('editor.fieldConfig.visualization')">
      <ZnSelect
        :model-value="valueOf('visualization', 'span', 1)"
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
import { ZnNumberInput, ZnSelect, ZnSwitch } from '@zn-apps/ui-core'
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

function nullableNumber(key) {
  const value = config.value?.behavior?.[key]
  return value === null || value === undefined || value === '' ? null : value
}
</script>
