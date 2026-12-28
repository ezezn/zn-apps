<template>
  <ZnDialog
    :model-value="modelValue"
    :title="t('executor.detailTitle')"
    max-width="720px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div v-if="document" class="detail">
      <ZnDataView
        :model-value="viewValue"
        :schema="schema"
        label-position="top"
      />
    </div>

    <template #actions>
      <ZnButton
        v-if="canDelete"
        variant="outlined"
        scheme="error"
        @click="$emit('delete', document)"
      >
        <template #icon>
          <ZnIcon name="delete" :size="18" />
        </template>
        {{ t('executor.delete') }}
      </ZnButton>
      <span class="spacer" />
      <ZnButton variant="text" @click="$emit('update:modelValue', false)">
        {{ t('executor.close') }}
      </ZnButton>
      <ZnButton v-if="canEdit" variant="filled" @click="$emit('edit', document)">
        <template #icon>
          <ZnIcon name="edit" :size="18" />
        </template>
        {{ t('executor.edit') }}
      </ZnButton>
    </template>
  </ZnDialog>
</template>

<script setup>
import { computed } from 'vue'
import { ZnButton, ZnDialog, ZnIcon } from '@zn-apps/ui-core'
import { ZnDataView } from '@zn-apps/ui-data-view'
import { useI18n } from 'vue-i18n'
import { buildDocumentViewSchema } from '../../helpers/documents.js'
import { normalizeAttributeConfig } from '../../helpers/attributeTypes.js'
import { formatDateByConfig, formatDateTime } from '../../helpers/format.js'
import { useExecutorStore } from '../../stores/executor.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  type: { type: Object, required: true },
  document: { type: Object, default: null },
  canEdit: { type: Boolean, default: false },
  canDelete: { type: Boolean, default: false }
})

defineEmits(['update:modelValue', 'edit', 'delete'])
const { t, locale } = useI18n()
const store = useExecutorStore()

const schema = computed(() => buildDocumentViewSchema({
  type: props.type,
  t,
  resolveOptions: store.resolveOptions
}))

/** Vista con fechas legibles; conserva `data` para los atributos customizables. */
const viewValue = computed(() => {
  if (!props.document) return {}
  const data = { ...(props.document.data ?? {}) }
  for (const field of props.type?.fields ?? []) {
    if (field.type !== 'date' || !data[field.key]) continue
    const config = normalizeAttributeConfig(field.type, field.config)
    data[field.key] = formatDateByConfig(data[field.key], config, locale.value)
  }
  return {
    ...props.document,
    data,
    createdAt: formatDateTime(props.document.createdAt, locale.value),
    updatedAt: formatDateTime(props.document.updatedAt, locale.value)
  }
})
</script>

<style scoped>
.detail {
  width: 100%;
}

.spacer {
  flex: 1 1 auto;
}
</style>
