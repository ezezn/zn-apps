<template>
  <div class="options-editor">
    <div class="options-editor__header">
      <span class="options-editor__label">{{ t('editor.fieldOptions') }}</span>
      <ZnButton variant="tonal" @click="addOption">
        <template #icon>
          <ZnIcon name="add" :size="18" />
        </template>
        {{ t('editor.addOption') }}
      </ZnButton>
    </div>
    <p class="options-editor__hint">{{ t('editor.fieldOptionsHint') }}</p>

    <div v-if="options.length === 0" class="options-editor__empty">
      {{ t('editor.optionsEmpty') }}
    </div>

    <div v-for="(option, index) in options" :key="index" class="options-editor__row">
      <ZnSingleLineText
        :model-value="option.value"
        :label="t('editor.optionValue')"
        size="small"
        variant="outlined"
        @update:model-value="updateOption(index, { value: $event })"
      />
      <ZnSingleLineText
        :model-value="option.label"
        :label="t('editor.optionLabel')"
        size="small"
        variant="outlined"
        @update:model-value="updateOption(index, { label: $event })"
      />
      <ZnButton
        variant="text"
        icon-only
        :aria-label="t('editor.removeOption')"
        :title="t('editor.removeOption')"
        @click="removeOption(index)"
      >
        <ZnIcon name="delete" :size="20" />
      </ZnButton>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ZnButton, ZnIcon, ZnSingleLineText } from '@zn-apps/ui-core'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  /** Lista de opciones `[{ value, label }]`. */
  modelValue: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:modelValue'])
const { t } = useI18n()

const options = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []))

function emitOptions(next) {
  emit('update:modelValue', next)
}

function addOption() {
  emitOptions([...options.value, { value: '', label: '' }])
}

function updateOption(index, patch) {
  emitOptions(options.value.map((option, position) => (
    position === index ? { ...option, ...patch } : option
  )))
}

function removeOption(index) {
  emitOptions(options.value.filter((_, position) => position !== index))
}
</script>

<style scoped>
.options-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.options-editor__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.options-editor__label {
  color: var(--md-on-surface);
  font-size: 0.875rem;
  font-weight: 500;
}

.options-editor__hint {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  line-height: 1.4;
}

.options-editor__empty {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
}

.options-editor__row {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 8px;
  align-items: center;
}
</style>
