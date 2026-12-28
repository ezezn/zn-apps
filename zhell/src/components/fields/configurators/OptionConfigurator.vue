<template>
  <div class="field-configurator">
    <FieldConfigGroup :title="t('editor.fieldConfig.behavior')">
      <ZnSelect
        :model-value="valueOf('behavior', 'source', 'inline')"
        :options="sourceOptions"
        :label="t('editor.fieldConfig.source')"
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'source', $event)"
      />
      <ZnSelect
        v-if="valueOf('behavior', 'source', 'inline') === 'list'"
        :model-value="valueOf('behavior', 'listId', null)"
        :options="listOptions"
        :label="t('editor.fieldConfig.list')"
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'listId', $event)"
      />
      <template v-if="valueOf('behavior', 'source', 'inline') === 'list'">
        <ZnSingleLineText
          :model-value="valueOf('behavior', 'labelField', '')"
          :label="t('editor.fieldConfig.labelField')"
          variant="outlined"
          size="small"
          @update:model-value="set('behavior', 'labelField', $event || null)"
        />
        <ZnSingleLineText
          :model-value="valueOf('behavior', 'valueField', 'id')"
          :label="t('editor.fieldConfig.valueField')"
          variant="outlined"
          size="small"
          @update:model-value="set('behavior', 'valueField', $event || null)"
        />
      </template>
    </FieldConfigGroup>

    <FieldConfigGroup :title="t('editor.fieldConfig.visualization')">
      <ZnSelect
        :model-value="valueOf('visualization', 'widget', defaultWidget)"
        :options="widgetOptions"
        :label="t('editor.fieldConfig.widget')"
        variant="outlined"
        size="small"
        @update:model-value="set('visualization', 'widget', $event)"
      />
      <ZnSwitch
        v-if="type === 'single-option'"
        :model-value="Boolean(valueOf('visualization', 'allowRadio', true))"
        :label-right="t('editor.fieldConfig.allowRadio')"
        @update:model-value="set('visualization', 'allowRadio', $event)"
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

const defaultWidget = computed(() => (props.type === 'multi-option' ? 'multi-select' : 'select'))

const sourceOptions = computed(() => [
  { value: 'inline', label: t('editor.fieldConfig.sourceInline') },
  { value: 'list', label: t('editor.fieldConfig.sourceList') }
])

const listOptions = computed(() => [
  { value: null, label: t('editor.fieldConfig.noList') },
  ...props.lists.map((list) => ({ value: list.id, label: list.name || list.id }))
])

const widgetOptions = computed(() =>
  props.type === 'multi-option'
    ? [
        { value: 'multi-select', label: t('editor.fieldConfig.widgetMultiSelect') },
        { value: 'checkbox', label: t('editor.fieldConfig.widgetCheckbox') }
      ]
    : [
        { value: 'select', label: t('editor.fieldConfig.widgetSelect') },
        { value: 'radio', label: t('editor.fieldConfig.widgetRadio') }
      ]
)
</script>
