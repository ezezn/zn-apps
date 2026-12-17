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
import { i18n } from '../../i18n/index.js'
import { buildDocumentViewSchema } from '../../helpers/documents.js'
import { formatDateTime } from '../../helpers/format.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  type: { type: Object, required: true },
  document: { type: Object, default: null },
  canEdit: { type: Boolean, default: false },
  canDelete: { type: Boolean, default: false }
})

defineEmits(['update:modelValue', 'edit', 'delete'])
const t = (...args) => i18n.global.t(...args)

const locale = computed(() => i18n.global.locale.value)

const schema = computed(() => buildDocumentViewSchema({ type: props.type, t }))

/** Vista con fechas legibles; conserva `data` para los atributos customizables. */
const viewValue = computed(() => {
  if (!props.document) return {}
  return {
    ...props.document,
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
