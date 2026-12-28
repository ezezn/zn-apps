<template>
  <div class="field-configurator">
    <FieldConfigGroup :title="t('editor.fieldConfig.validation')">
      <ZnSwitch
        :model-value="Boolean(valueOf('validation', ruleKey, true))"
        :label-right="t(`editor.fieldConfig.${ruleKey}Validation`)"
        @update:model-value="set('validation', ruleKey, $event)"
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

const RULE_BY_TYPE = Object.freeze({ email: 'email', url: 'url', phone: 'phone' })
const ruleKey = computed(() => RULE_BY_TYPE[props.type] ?? 'email')

const spanOptions = computed(() => [
  { value: 1, label: t('editor.fieldConfig.span1') },
  { value: 2, label: t('editor.fieldConfig.span2') }
])
</script>
