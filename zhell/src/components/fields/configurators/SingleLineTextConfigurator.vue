<template>
  <div class="field-configurator">
    <FieldConfigGroup :title="t('editor.fieldConfig.behavior')">
      <ZnNumberInput
        :model-value="valueOf('behavior', 'maxLength', 200)"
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
import { ZnNumberInput, ZnSelect, ZnSingleLineText } from '@zn-apps/ui-core'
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

const spanOptions = computed(() => [
  { value: 1, label: t('editor.fieldConfig.span1') },
  { value: 2, label: t('editor.fieldConfig.span2') }
])
</script>
