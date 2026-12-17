<template>
  <div v-if="spec" class="panel">
    <ZnSection :title="t('editor.general')" :columns="1">
      <p class="panel__hint">{{ t('editor.generalHint') }}</p>

      <div class="form-grid">
        <ZnSingleLineText
          :model-value="spec.displayName"
          :label="t('editor.displayName')"
          variant="filled"
          required
          :error="errorFor('displayName')"
          @update:model-value="store.updateGeneral({ displayName: $event })"
        />

        <ZnSingleLineText
          :model-value="spec.projectName"
          :label="t('editor.projectName')"
          variant="filled"
          required
          :hint="projectNameHint"
          :error="errorFor('projectName')"
          @update:model-value="store.updateGeneral({ projectName: $event })"
        />

        <ZnMultilineText
          :model-value="spec.description"
          :label="t('editor.description')"
          variant="filled"
          :rows="3"
          @update:model-value="store.updateGeneral({ description: $event })"
        />
      </div>
    </ZnSection>

    <ZnSection :title="t('editor.metadataTitle')" :columns="2">
      <div class="meta-item">
        <span class="meta-item__label">{{ t('editor.createdBy') }}</span>
        <span class="meta-item__value">{{ spec.createdBy || t('common.unknown') }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-item__label">{{ t('editor.structureVersion') }}</span>
        <span class="meta-item__value">{{ spec.version }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-item__label">{{ t('editor.createdAt') }}</span>
        <span class="meta-item__value">{{ formatDateTime(spec.createdAt, locale) }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-item__label">{{ t('editor.updatedAt') }}</span>
        <span class="meta-item__value">{{ formatDateTime(spec.updatedAt, locale) }}</span>
      </div>
    </ZnSection>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ZnMultilineText, ZnSection, ZnSingleLineText } from '@zn-apps/ui-core'
import { i18n } from '../../i18n/index.js'
import { useEditorStore } from '../../stores/editor.js'
import { sanitizeProjectName } from '../../helpers/projectName.js'
import { formatDateTime } from '../../helpers/format.js'

const t = (...args) => i18n.global.t(...args)
const locale = computed(() => i18n.global.locale.value)
const store = useEditorStore()
const spec = computed(() => store.spec)

const projectNameHint = computed(() => {
  const raw = spec.value?.projectName ?? ''
  const sanitized = sanitizeProjectName(raw)
  if (raw && sanitized && sanitized !== raw) {
    return t('editor.projectNameHint') + ' ' + t('editor.projectNamePreview', { name: sanitized })
  }
  return t('editor.projectNameHint')
})

function errorFor(key) {
  const code = store.validationErrors[key]
  return code ? t(`errors.${code}`) : ''
}
</script>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.panel__hint {
  margin: 0 0 8px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
  border-radius: 12px;
  background: var(--md-surface-container-low);
}

.meta-item__label {
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
}

.meta-item__value {
  color: var(--md-on-surface);
  font-size: 0.9rem;
  overflow-wrap: anywhere;
}
</style>
