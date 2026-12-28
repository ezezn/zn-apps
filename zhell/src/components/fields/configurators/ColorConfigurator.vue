<template>
  <div class="field-configurator">
    <FieldConfigGroup :title="t('editor.fieldConfig.behavior')">
      <ZnSelect
        :model-value="valueOf('behavior', 'format', 'hex')"
        :options="formatOptions"
        :label="t('editor.fieldConfig.colorFormat')"
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'format', $event)"
      />
    </FieldConfigGroup>

    <FieldConfigGroup :title="t('editor.fieldConfig.validation')">
      <ZnSwitch
        :model-value="Boolean(valueOf('validation', 'hex', true))"
        :label-right="t('editor.fieldConfig.hexValidation')"
        @update:model-value="set('validation', 'hex', $event)"
      />
    </FieldConfigGroup>

    <FieldConfigGroup :title="t('editor.fieldConfig.visualization')">
      <ZnSelect
        :model-value="valueOf('visualization', 'widget', 'color-picker')"
        :options="widgetOptions"
        :label="t('editor.fieldConfig.widget')"
        variant="outlined"
        size="small"
        @update:model-value="set('visualization', 'widget', $event)"
      />
      <ZnSwitch
        :model-value="Boolean(valueOf('visualization', 'allowHexText', true))"
        :label-right="t('editor.fieldConfig.allowHexText')"
        @update:model-value="set('visualization', 'allowHexText', $event)"
      />
    </FieldConfigGroup>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ZnSelect, ZnSwitch } from '@zn-apps/ui-core'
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

const formatOptions = computed(() => [
  { value: 'hex', label: t('editor.fieldConfig.formatHex') }
])

const widgetOptions = computed(() => [
  { value: 'color-picker', label: t('editor.fieldConfig.widgetColorPicker') },
  { value: 'hex-text', label: t('editor.fieldConfig.widgetHexText') }
])
</script>
