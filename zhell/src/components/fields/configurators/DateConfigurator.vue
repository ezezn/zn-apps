<template>
  <div class="field-configurator">
    <FieldConfigGroup :title="t('editor.fieldConfig.behavior')">
      <ZnSelect
        :model-value="valueOf('behavior', 'format', 'date')"
        :options="formatOptions"
        :label="t('editor.fieldConfig.dateFormat')"
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'format', $event)"
      />
      <ZnSwitch
        :model-value="Boolean(valueOf('behavior', 'storeTimezone', true))"
        :label-right="t('editor.fieldConfig.storeTimezone')"
        @update:model-value="set('behavior', 'storeTimezone', $event)"
      />
    </FieldConfigGroup>

    <FieldConfigGroup :title="t('editor.fieldConfig.visualization')">
      <ZnSelect
        :model-value="valueOf('visualization', 'display', 'date')"
        :options="formatOptions"
        :label="t('editor.fieldConfig.display')"
        variant="outlined"
        size="small"
        @update:model-value="set('visualization', 'display', $event)"
      />
      <ZnSingleLineText
        :model-value="valueOf('visualization', 'formatString', '')"
        :label="t('editor.fieldConfig.formatString')"
        variant="outlined"
        size="small"
        @update:model-value="set('visualization', 'formatString', $event || null)"
      />
    </FieldConfigGroup>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ZnSelect, ZnSingleLineText, ZnSwitch } from '@zn-apps/ui-core'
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
  { value: 'date', label: t('editor.fieldConfig.formatDate') },
  { value: 'datetime', label: t('editor.fieldConfig.formatDateTime') }
])
</script>
