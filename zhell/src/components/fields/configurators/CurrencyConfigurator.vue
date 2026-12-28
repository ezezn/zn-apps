<template>
  <div class="field-configurator">
    <FieldConfigGroup :title="t('editor.fieldConfig.behavior')">
      <ZnNumberInput
        :model-value="valueOf('behavior', 'decimals', 2)"
        :label="t('editor.fieldConfig.decimals')"
        :min="0"
        :max="4"
        :step="1"
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'decimals', $event ?? 2)"
      />
    </FieldConfigGroup>

    <FieldConfigGroup :title="t('editor.fieldConfig.visualization')">
      <ZnSwitch
        :model-value="Boolean(valueOf('visualization', 'showSymbol', true))"
        :label-right="t('editor.fieldConfig.showSymbol')"
        @update:model-value="set('visualization', 'showSymbol', $event)"
      />
      <ZnSwitch
        :model-value="Boolean(valueOf('visualization', 'showCode', false))"
        :label-right="t('editor.fieldConfig.showCode')"
        @update:model-value="set('visualization', 'showCode', $event)"
      />
    </FieldConfigGroup>
  </div>
</template>

<script setup>
import { ZnNumberInput, ZnSwitch } from '@zn-apps/ui-core'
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
const { valueOf, set } = useFieldConfigurator(props, emit)
</script>
