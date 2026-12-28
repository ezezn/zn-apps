<template>
  <article class="field-card" :class="{ 'field-card--expanded': expanded }">
    <header class="field-card__header">
      <button
        type="button"
        class="field-card__toggle"
        :aria-expanded="expanded ? 'true' : 'false'"
        @click="$emit('toggle')"
      >
        <ZnIcon :name="expanded ? 'expand_less' : 'expand_more'" :size="22" />
        <span class="field-card__label">{{ field.label || t('editor.fieldLabel') }}</span>
        <code class="field-card__key">{{ field.key || '—' }}</code>
        <ZnChip
          v-if="field.required"
          variant="assist"
          size="small"
          :label="t('editor.fieldRequired')"
        />
        <span class="field-card__type">{{ t(`editor.fieldTypes.${field.type}`) }}</span>
      </button>
      <ZnButton
        variant="text"
        icon-only
        :aria-label="t('common.delete')"
        :title="t('common.delete')"
        @click="$emit('remove')"
      >
        <ZnIcon name="delete" :size="20" />
      </ZnButton>
    </header>

    <div v-if="expanded" class="field-card__body">
      <h3 class="field-card__section-title">{{ t('editor.generalOptions') }}</h3>
      <div class="field-card__grid">
        <ZnSingleLineText
          :model-value="field.label"
          :label="t('editor.fieldLabel')"
          variant="outlined"
          required
          :error="errorFor(`${basePath}:label`)"
          @update:model-value="patch({ label: $event })"
        />

        <ZnSingleLineText
          :model-value="field.key"
          :label="t('editor.fieldKey')"
          variant="outlined"
          :hint="t('editor.fieldKeyHint')"
          :error="errorFor(`${basePath}:key`)"
          @update:model-value="patch({ key: $event })"
        />

        <ZnSelect
          :model-value="field.type"
          :label="t('editor.fieldType')"
          :options="typeOptions"
          variant="outlined"
          @update:model-value="changeType"
        />

        <div class="field-card__switch">
          <ZnSwitch
            :model-value="field.required"
            :label-right="t('editor.fieldRequired')"
            @update:model-value="patch({ required: $event })"
          />
        </div>

        <FieldDefaultValueInput
          :model-value="field.defaultValue"
          :type="field.type"
          :options="field.options"
          :label="t('editor.fieldDefault')"
          @update:model-value="patch({ defaultValue: $event })"
        />
      </div>

      <div v-if="hasOptions" class="field-card__options">
        <FieldOptionsEditor
          :model-value="field.options"
          @update:model-value="patch({ options: $event })"
        />
        <p v-if="errorFor(`${basePath}:options`)" class="field-card__error">
          {{ errorFor(`${basePath}:options`) }}
        </p>
      </div>

      <template v-if="isAttribute">
        <h3 class="field-card__section-title">{{ t('editor.specificOptions') }}</h3>
        <FieldConfigurator
          :type="field.type"
          :model-value="field.config"
          :lists="lists"
          :document-types="documentTypes"
          @update:model-value="patch({ config: $event })"
        />
      </template>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import {
  ZnButton,
  ZnChip,
  ZnIcon,
  ZnSelect,
  ZnSingleLineText,
  ZnSwitch
} from '@zn-apps/ui-core'
import { useI18n } from 'vue-i18n'
import { useEditorStore } from '../../stores/editor.js'
import { useValidationErrors } from '../../composables/useValidationErrors.js'
import {
  SUPPORTED_ATTRIBUTE_TYPES,
  getAttributeTypeConfig,
  normalizeAttributeConfig
} from '../../helpers/attributeTypes.js'
import { isAttributeField, isOptionField } from '../../helpers/fieldKinds.js'
import FieldConfigurator from '../fields/FieldConfigurator.vue'
import FieldDefaultValueInput from '../fields/FieldDefaultValueInput.vue'
import FieldOptionsEditor from '../fields/FieldOptionsEditor.vue'

const props = defineProps({
  typeId: { type: String, required: true },
  field: { type: Object, required: true },
  index: { type: Number, required: true },
  expanded: { type: Boolean, default: false },
  lists: { type: Array, default: () => [] },
  documentTypes: { type: Array, default: () => [] }
})

defineEmits(['toggle', 'remove'])
const { t } = useI18n()
const store = useEditorStore()
const errorFor = useValidationErrors()

const basePath = computed(() => `field:${props.typeId}:${props.field.key}`)
const isAttribute = computed(() => isAttributeField(props.field.type))
const hasOptions = computed(() => isOptionField(props.field.type))

const typeOptions = computed(() =>
  SUPPORTED_ATTRIBUTE_TYPES.map((value) => ({
    value,
    label: t(`editor.fieldTypes.${value}`)
  }))
)

function patch(change) {
  store.patchField(props.typeId, props.index, change)
}

function changeType(value) {
  const defaults = getAttributeTypeConfig(value)
  const patchValue = {
    type: value,
    config: normalizeAttributeConfig(value),
    defaultValue: defaults?.default ?? ''
  }
  if (!isOptionField(value)) patchValue.options = []
  patch(patchValue)
}
</script>

<style scoped>
.field-card {
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 12px;
  background: var(--md-surface-container-low);
  overflow: hidden;
}

.field-card--expanded {
  background: var(--md-surface-container);
  border-color: var(--md-primary);
}

.field-card__header {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px 4px 4px;
}

.field-card__toggle {
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.field-card__toggle:hover {
  background: var(--md-surface-container-highest);
}

.field-card__toggle:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.field-card__label {
  color: var(--md-on-surface);
  font-weight: 500;
}

.field-card__key {
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--md-surface-variant);
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
}

.field-card__type {
  margin-left: auto;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  white-space: nowrap;
}

.field-card__body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 12px 16px 16px;
  border-top: 1px solid var(--md-outline-variant, var(--md-outline));
}

.field-card__section-title {
  margin: 0;
  color: var(--md-on-surface);
  font-size: 0.9375rem;
  font-weight: 500;
}

.field-card__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  align-items: start;
}

.field-card__switch {
  display: flex;
  align-items: center;
  min-height: 56px;
}

.field-card__options {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-card__error {
  margin: 0;
  color: var(--md-error);
  font-size: 0.75rem;
}
</style>
