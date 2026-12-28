<template>
  <div v-if="type" class="panel">
    <ZnSection :title="t('editor.typeTitle')" :columns="1">
      <div class="form-grid">
        <ZnSingleLineText
          :model-value="type.name"
          :label="t('editor.typeName')"
          variant="filled"
          required
          :error="errorFor(`type:${type.id}:name`)"
          @update:model-value="store.updateType(type.id, { name: $event })"
        />
        <ZnMultilineText
          :model-value="type.description"
          :label="t('editor.typeDescription')"
          variant="filled"
          :rows="2"
          @update:model-value="store.updateType(type.id, { description: $event })"
        />
      </div>
    </ZnSection>

    <ZnSection :title="t('editor.predefinedTitle')" :columns="1">
      <p class="panel__hint">{{ t('editor.predefinedHint') }}</p>
      <ul class="attribute-list">
        <li v-for="attribute in PREDEFINED_ATTRIBUTES" :key="attribute.key" class="attribute-row attribute-row--fixed">
          <span class="attribute-row__main">
            <ZnIcon name="lock" :size="18" />
            <span class="attribute-row__label">{{ predefinedLabel(attribute.key) }}</span>
            <code class="attribute-row__key">{{ attribute.key }}</code>
          </span>
          <span class="attribute-row__type">{{ t(`editor.fieldTypes.${attribute.type}`) }}</span>
        </li>
      </ul>
    </ZnSection>

    <ZnSection :title="t('editor.customTitle')" :columns="1">
      <template #title>
        <div class="section-title">
          <h2 class="section-title__text">{{ t('editor.customTitle') }}</h2>
          <ZnButton variant="tonal" @click="addDialogOpen = true">
            <template #icon>
              <ZnIcon name="add" :size="18" />
            </template>
            {{ t('editor.addField') }}
          </ZnButton>
        </div>
      </template>

      <p class="panel__hint">{{ t('editor.customHint') }}</p>

      <EmptyState
        v-if="type.fields.length === 0"
        icon="view_list"
        :title="t('editor.customEmpty')"
        :action-label="t('editor.addField')"
        @action="addDialogOpen = true"
      />

      <ul v-else class="field-list">
        <li v-for="(field, index) in type.fields" :key="index">
          <FieldEditorCard
            :type-id="type.id"
            :field="field"
            :index="index"
            :expanded="isExpanded(index)"
            :lists="store.spec.lists"
            :document-types="store.spec.documentTypes"
            @toggle="toggle(index)"
            @remove="askRemoveField(field, index)"
          />
        </li>
      </ul>
    </ZnSection>

    <div class="danger-zone">
      <ZnButton variant="outlined" scheme="error" @click="askRemoveType">
        <template #icon>
          <ZnIcon name="delete" :size="18" />
        </template>
        {{ t('editor.deleteType') }}
      </ZnButton>
    </div>

    <AddFieldDialog v-model="addDialogOpen" @select="addFieldOfType" />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import {
  ZnButton,
  ZnIcon,
  ZnMultilineText,
  ZnSection,
  ZnSingleLineText,
  useDialogs
} from '@zn-apps/ui-core'
import { useI18n } from 'vue-i18n'
import { useEditorStore } from '../../stores/editor.js'
import { useValidationErrors } from '../../composables/useValidationErrors.js'
import { PREDEFINED_ATTRIBUTES } from '../../helpers/documents.js'
import { getAttributeTypeConfig, normalizeAttributeConfig } from '../../helpers/attributeTypes.js'
import EmptyState from '../EmptyState.vue'
import AddFieldDialog from './AddFieldDialog.vue'
import FieldEditorCard from './FieldEditorCard.vue'

const props = defineProps({
  typeId: { type: String, required: true }
})

const { t } = useI18n()
const { confirm } = useDialogs()
const store = useEditorStore()
const errorFor = useValidationErrors()

const type = computed(() =>
  store.spec?.documentTypes.find((item) => item.id === props.typeId) ?? null
)

const addDialogOpen = ref(false)
const expandedIndices = ref(new Set())

watch(() => props.typeId, () => {
  addDialogOpen.value = false
  expandedIndices.value = new Set()
})

function isExpanded(index) {
  return expandedIndices.value.has(index)
}

function toggle(index) {
  const next = new Set(expandedIndices.value)
  if (next.has(index)) next.delete(index)
  else next.add(index)
  expandedIndices.value = next
}

function addFieldOfType(fieldType) {
  if (!type.value) return
  const defaults = getAttributeTypeConfig(fieldType)
  const field = store.addField(props.typeId, {
    key: fieldType,
    label: t(`editor.fieldTypes.${fieldType}`),
    type: fieldType,
    required: false,
    defaultValue: defaults?.default ?? '',
    options: [],
    config: normalizeAttributeConfig(fieldType)
  })
  if (!field) return
  const index = type.value.fields.indexOf(field)
  if (index >= 0) {
    const next = new Set(expandedIndices.value)
    next.add(index)
    expandedIndices.value = next
  }
}

function predefinedLabel(key) {
  return t(`common.fields.${key}`)
}

async function askRemoveField(field, index) {
  const accepted = await confirm(
    t('editor.deleteFieldMessage', { label: field.label || field.key }),
    {
      title: t('editor.deleteFieldTitle'),
      confirmText: t('common.delete'),
      cancelText: t('common.cancel')
    }
  )
  if (!accepted) return
  store.removeField(props.typeId, field.key)
  const next = new Set()
  for (const position of expandedIndices.value) {
    if (position < index) next.add(position)
    else if (position > index) next.add(position - 1)
  }
  expandedIndices.value = next
}

async function askRemoveType() {
  const accepted = await confirm(t('editor.deleteTypeMessage'), {
    title: t('editor.deleteTypeTitle'),
    confirmText: t('common.delete'),
    cancelText: t('common.cancel')
  })
  if (!accepted) return
  store.removeType(props.typeId)
}
</script>

<style scoped src="../../styles/editorPanel.css"></style>

<style scoped>
.panel__hint {
  margin: 0 0 12px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
}

.section-title__text {
  margin: 0;
  color: var(--md-on-background);
  font-size: 1.25rem;
  font-weight: 500;
}

.attribute-list,
.field-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.attribute-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 12px;
  background: var(--md-surface-container-low);
}

.attribute-row--fixed {
  border-style: dashed;
}

.attribute-row__main {
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.attribute-row__label {
  color: var(--md-on-surface);
  font-weight: 500;
}

.attribute-row__key {
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--md-surface-variant);
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
}

.attribute-row__type {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  white-space: nowrap;
}

.danger-zone {
  display: flex;
  justify-content: flex-start;
  padding: 8px 16px 24px;
}
</style>
