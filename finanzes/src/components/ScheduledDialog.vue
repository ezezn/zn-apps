<template>
  <ZnDialog
    :model-value="modelValue"
    :title="scheduled ? t('scheduled.editTitle') : t('scheduled.newTitle')"
    max-width="640px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <ZnAlert
      v-if="accounts.length === 0"
      class="scheduled-dialog__alert"
      variant="warning"
      :model-value="true"
      :dismissible="false"
    >
      {{ t('accounts.noneHint') }}
    </ZnAlert>

    <ZnDataForm
      ref="formRef"
      v-model="draft"
      :schema="schema"
      :show-actions="false"
      @change="onChange"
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
import { ZnAlert, ZnButton, ZnDialog } from '@zn-apps/ui-core'
import { ZnDataForm } from '@zn-apps/ui-data-form'
import { clone } from '@zn-apps/ui-data-core'
import { i18n } from '../i18n/index.js'
import { scheduledFormSchema } from '../data/scheduled-schema.js'
import {
  TRANSACTION_TYPES
} from '../helpers/transactions.js'
import {
  createScheduledDraft,
  normalizeScheduled,
  validateScheduled
} from '../helpers/scheduled.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  scheduled: { type: Object, default: null },
  accounts: { type: Array, default: () => [] },
  ownerId: { type: Number, default: null },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const t = (...args) => i18n.global.t(...args)

const formRef = ref(null)
const draft = ref(createScheduledDraft())
const errors = ref({})
/** Live type of the form; drives the optional destination account. */
const currentType = ref(TRANSACTION_TYPES.DEBIT)

const schema = computed(() =>
  scheduledFormSchema({
    t,
    errors: errors.value,
    accounts: props.accounts,
    type: currentType.value
  })
)

watch(
  () => [props.modelValue, props.scheduled, props.ownerId],
  ([open]) => {
    if (!open) return
    draft.value = props.scheduled
      ? normalizeScheduled(clone(props.scheduled))
      : createScheduledDraft({ ownerId: props.ownerId })
    currentType.value = draft.value.type
    errors.value = {}
  },
  { immediate: true }
)

function onChange(value, path) {
  if (path === 'type') currentType.value = value.type
  if (errors.value[path]) errors.value = { ...errors.value, [path]: '' }
}

function handleSave(value) {
  const scheduled = normalizeScheduled(value)
  const invalid = validateScheduled(scheduled)
  errors.value = {
    name: invalid.name ? t('errors.name') : '',
    approximateAmount: invalid.approximateAmount ? t('errors.amount') : '',
    frequency: invalid.frequency ? t('errors.required') : '',
    dueDate: invalid.dueDate ? t('errors.date') : '',
    accountId: invalid.accountId ? t('errors.account') : '',
    destinationAccountId: invalid.destinationAccountId
      ? scheduled.accountId === scheduled.destinationAccountId
        ? t('errors.sameAccount')
        : t('errors.destination')
      : ''
  }
  if (Object.keys(invalid).length > 0) return
  emit('submit', scheduled)
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.scheduled-dialog__alert {
  margin: 0 0 16px;
}
</style>
