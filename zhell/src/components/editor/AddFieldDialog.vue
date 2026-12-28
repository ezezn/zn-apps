<template>
  <ZnDialog
    :model-value="modelValue"
    :title="t('editor.addFieldTitle')"
    max-width="560px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <p class="add-field__hint">{{ t('editor.addFieldTypeHint') }}</p>

    <div class="add-field__grid">
      <button
        v-for="fieldType in SUPPORTED_ATTRIBUTE_TYPES"
        :key="fieldType"
        type="button"
        class="add-field__option"
        @click="choose(fieldType)"
      >
        <ZnIcon name="add" :size="18" />
        <span>{{ t(`editor.fieldTypes.${fieldType}`) }}</span>
      </button>
    </div>

    <template #actions>
      <ZnButton variant="text" @click="close">{{ t('common.cancel') }}</ZnButton>
    </template>
  </ZnDialog>
</template>

<script setup>
import { ZnButton, ZnDialog, ZnIcon } from '@zn-apps/ui-core'
import { useI18n } from 'vue-i18n'
import { SUPPORTED_ATTRIBUTE_TYPES } from '../../helpers/attributeTypes.js'

defineProps({
  modelValue: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'select'])
const { t } = useI18n()

function close() {
  emit('update:modelValue', false)
}

function choose(fieldType) {
  emit('select', fieldType)
  close()
}
</script>

<style scoped>
.add-field__hint {
  margin: 0 0 12px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}

.add-field__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 8px;
}

.add-field__option {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 12px;
  background: var(--md-surface-container-low);
  color: var(--md-on-surface);
  font: inherit;
  font-size: 0.875rem;
  text-align: left;
  cursor: pointer;
}

.add-field__option:hover {
  background: var(--md-surface-container);
}

.add-field__option:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}
</style>
