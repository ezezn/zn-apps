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
          <ZnButton variant="tonal" @click="openCreate">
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
        @action="openCreate"
      />

      <ul v-else class="attribute-list">
        <li v-for="field in type.fields" :key="field.key" class="attribute-row">
          <span class="attribute-row__main">
            <span class="attribute-row__label">{{ field.label || field.key }}</span>
            <code class="attribute-row__key">{{ field.key }}</code>
            <ZnChip
              v-if="field.required"
              variant="assist"
              size="small"
              :label="t('editor.fieldRequired')"
            />
          </span>
          <span class="attribute-row__type">{{ t(`editor.fieldTypes.${field.type}`) }}</span>
          <span class="attribute-row__actions">
            <ZnButton
              variant="text"
              icon-only
              :aria-label="t('common.edit')"
              :title="t('common.edit')"
              @click="openEdit(field)"
            >
              <ZnIcon name="edit" :size="20" />
            </ZnButton>
            <ZnButton
              variant="text"
              icon-only
              :aria-label="t('common.delete')"
              :title="t('common.delete')"
              @click="askRemoveField(field)"
            >
              <ZnIcon name="delete" :size="20" />
            </ZnButton>
          </span>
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

    <FieldDialog
      v-model="dialogOpen"
      :field="editingField"
      :type="type"
      @submit="submitField"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import {
  ZnButton,
  ZnChip,
  ZnIcon,
  ZnMultilineText,
  ZnSection,
  ZnSingleLineText,
  useDialogs
} from '@zn-apps/ui-core'
import { i18n } from '../../i18n/index.js'
import { useEditorStore } from '../../stores/editor.js'
import { PREDEFINED_ATTRIBUTES } from '../../helpers/documents.js'
import EmptyState from '../EmptyState.vue'
import FieldDialog from './FieldDialog.vue'

const props = defineProps({
  typeId: { type: String, required: true }
})

const t = (...args) => i18n.global.t(...args)
const { confirm } = useDialogs()
const store = useEditorStore()

const type = computed(() =>
  store.spec?.documentTypes.find((item) => item.id === props.typeId) ?? null
)

const dialogOpen = ref(false)
const editingField = ref(null)

watch(() => props.typeId, () => {
  dialogOpen.value = false
  editingField.value = null
})

function errorFor(key) {
  const code = store.validationErrors[key]
  return code ? t(`errors.${code}`) : ''
}

function predefinedLabel(key) {
  return t(`common.fields.${key}`)
}

function openCreate() {
  editingField.value = null
  dialogOpen.value = true
}

function openEdit(field) {
  editingField.value = field
  dialogOpen.value = true
}

function submitField(payload) {
  if (editingField.value) {
    store.updateField(props.typeId, editingField.value.key, payload)
  } else {
    store.addField(props.typeId, payload)
  }
  editingField.value = null
}

async function askRemoveField(field) {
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

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.panel__hint {
  margin: 0 0 12px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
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

.attribute-list {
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

.attribute-row__actions {
  display: flex;
  gap: 4px;
}

.danger-zone {
  display: flex;
  justify-content: flex-start;
  padding: 8px 16px 24px;
}
</style>
