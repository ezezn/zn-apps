<template>
  <div class="field-configurator">
    <FieldConfigGroup :title="t('editor.fieldConfig.behavior')">
      <ZnSelect
        :model-value="selectedDocumentTypes"
        :options="documentTypeOptions"
        :label="t('editor.fieldConfig.documentTypes')"
        :hint="t('editor.fieldConfig.documentTypesHint')"
        multiple
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'documentTypes', $event)"
      />
      <ZnSelect
        :model-value="valueOf('behavior', 'listId', null)"
        :options="listOptions"
        :label="t('editor.fieldConfig.list')"
        variant="outlined"
        size="small"
        @update:model-value="set('behavior', 'listId', $event)"
      />
    </FieldConfigGroup>

    <FieldConfigGroup :title="t('editor.fieldConfig.visualization')">
      <ZnSelect
        :model-value="valueOf('visualization', 'widget', 'select')"
        :options="widgetOptions"
        :label="t('editor.fieldConfig.widget')"
        variant="outlined"
        size="small"
        @update:model-value="set('visualization', 'widget', $event)"
      />
    </FieldConfigGroup>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ZnSelect } from '@zn-apps/ui-core'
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

const selectedDocumentTypes = computed(() => {
  const value = valueOf('behavior', 'documentTypes', [])
  return Array.isArray(value) ? value.map(String) : []
})

const documentTypeOptions = computed(() =>
  props.documentTypes.map((type) => ({ value: type.id, label: type.name || type.id }))
)

const listOptions = computed(() => [
  { value: null, label: t('editor.fieldConfig.noList') },
  ...props.lists.map((list) => ({ value: list.id, label: list.name || list.id }))
])

const widgetOptions = computed(() => [
  { value: 'select', label: t('editor.fieldConfig.widgetSelect') }
])
</script>
