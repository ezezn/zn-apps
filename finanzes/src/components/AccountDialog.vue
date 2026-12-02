<template>
  <ZnDialog
    :model-value="modelValue"
    :title="account ? t('accounts.editTitle') : t('accounts.newTitle')"
    max-width="640px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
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
import { ZnButton, ZnDialog } from '@zn-apps/ui-core'
import { ZnDataForm } from '@zn-apps/ui-data-form'
import { clone } from '@zn-apps/ui-data-core'
import { i18n } from '../i18n/index.js'
import { accountFormSchema } from '../data/account-schema.js'
import { useMoney } from '../composables/useMoney.js'
import { ACCOUNT_TYPES, createAccountDraft, normalizeAccount, validateAccount } from '../helpers/accounts.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  account: { type: Object, default: null },
  accounts: { type: Array, default: () => [] },
  users: { type: Array, default: () => [] },
  ownerId: { type: Number, default: null },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const t = (...args) => i18n.global.t(...args)
const { defaultCurrency } = useMoney()

const formRef = ref(null)
const draft = ref(createAccountDraft())
const errors = ref({})

const schema = computed(() =>
  accountFormSchema({
    t,
    errors: errors.value,
    accounts: props.accounts,
    users: props.users,
    account: props.account,
    defaultCurrency: defaultCurrency.value
  })
)

watch(
  () => [props.modelValue, props.account, props.ownerId],
  ([open]) => {
    if (!open) return
    draft.value = props.account
      ? normalizeAccount(clone(props.account))
      : createAccountDraft({ ownerId: props.ownerId })
    errors.value = {}
  },
  { immediate: true }
)

function onChange(value, path) {
  if (errors.value[path]) errors.value = { ...errors.value, [path]: '' }

  // A reserve account inherits its type and entity from its parent account.
  if (path === 'isReserve' && value === true && draft.value.parentId) {
    const parent = props.accounts.find((account) => Number(account.id) === Number(draft.value.parentId))
    if (parent) {
      draft.value = {
        ...draft.value,
        type: parent.type || ACCOUNT_TYPES.BANK,
        bankEntity: parent.bankEntity || ''
      }
    }
  }

  // When the parent changes while reserve is on, re-inherit type and entity.
  if (path === 'parentId' && draft.value.isReserve) {
    const parent = props.accounts.find((account) => Number(account.id) === Number(value))
    if (parent) {
      draft.value = {
        ...draft.value,
        type: parent.type || ACCOUNT_TYPES.BANK,
        bankEntity: parent.bankEntity || ''
      }
    } else {
      // No parent selected: a reserve account can't exist without one.
      draft.value = { ...draft.value, isReserve: false }
    }
  }

  // A reserve account can only be toggled on when a parent is selected.
  if (path === 'isReserve' && value === true && !draft.value.parentId) {
    draft.value = { ...draft.value, isReserve: false }
  }
}

function handleSave(value) {
  const account = normalizeAccount(value)
  const invalid = validateAccount(account)
  errors.value = {
    name: invalid.name ? t('errors.required') : '',
    type: invalid.type ? t('errors.required') : '',
    parentId: invalid.parentId ? t('errors.required') : ''
  }
  if (Object.keys(invalid).length > 0) return
  emit('submit', account)
}

function close() {
  emit('update:modelValue', false)
}
</script>
