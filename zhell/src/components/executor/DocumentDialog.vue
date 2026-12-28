<template>
  <ZnDialog
    :model-value="modelValue"
    :title="title"
    max-width="680px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <ZnDataForm
      ref="formRef"
      v-model="draft"
      :schema="schema"
      :show-actions="false"
      @change="onFieldChange"
      @save="handleSave"
    />

    <template #actions>
      <ZnButton variant="text" :disabled="saving" @click="close">{{ t('common.cancel') }}</ZnButton>
      <ZnButton variant="filled" :disabled="saving" @click="formRef?.save()">
        {{ t('common.save') }}
      </ZnButton>
    </template>
  </ZnDialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ZnButton, ZnDialog } from '@zn-apps/ui-core'
import { ZnDataForm } from '@zn-apps/ui-data-form'
import { clone } from '@zn-apps/ui-data-core'
import { useI18n } from 'vue-i18n'
import {
  buildDocumentFormSchema,
  createDocumentDraft,
  validateDocument
} from '../../helpers/documents.js'
import { useExecutorStore } from '../../stores/executor.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  type: { type: Object, required: true },
  /** Documento existente al editar; `null` al crear. */
  document: { type: Object, default: null },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])
const { t } = useI18n()
const store = useExecutorStore()

const formRef = ref(null)
const draft = ref({ name: '', data: {} })
const errors = ref({})

const title = computed(() =>
  props.document ? t('executor.editDocumentTitle') : t('executor.newDocumentTitle')
)

const schema = computed(() =>
  buildDocumentFormSchema({
    type: props.type,
    t,
    resolveOptions: store.resolveOptions,
    errors: Object.fromEntries(
      Object.entries(errors.value).map(([path, code]) => [path, code ? t(`errors.${code}`) : ''])
    )
  })
)

watch(
  () => [props.modelValue, props.document, props.type],
  ([open]) => {
    if (!open) return
    draft.value = clone(createDocumentDraft({ type: props.type, document: props.document }))
    errors.value = {}
  },
  { immediate: true }
)

function onFieldChange(_value, path) {
  if (errors.value[path]) errors.value = { ...errors.value, [path]: '' }
}

function handleSave(value) {
  const invalid = validateDocument(value, props.type)
  errors.value = invalid
  if (Object.keys(invalid).length > 0) return
  emit('submit', clone(value))
}

function close() {
  emit('update:modelValue', false)
}
</script>
