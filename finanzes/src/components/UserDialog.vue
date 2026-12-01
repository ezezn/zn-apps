<template>
  <ZnDialog
    :model-value="modelValue"
    :title="user ? t('users.editTitle') : t('users.newTitle')"
    max-width="560px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <p class="user-dialog__notice">{{ t('users.passwordNotice') }}</p>

    <ZnDataForm
      ref="formRef"
      v-model="draft"
      :schema="schema"
      :show-actions="false"
      @change="onChange"
      @save="handleSave"
    />

    <div class="user-dialog__password">
      <p v-if="hasStoredPassword" class="user-dialog__status">
        <ZnIcon name="lock" :size="16" />
        {{ t('users.passwordStored') }}
      </p>

      <div class="user-dialog__password-fields">
        <ZnSingleLineText
          v-model="password"
          type="password"
          autocomplete="new-password"
          :label="hasStoredPassword ? t('users.newPassword') : t('users.password')"
          :hint="hasStoredPassword ? t('users.passwordKeep') : t('users.passwordHint')"
          :error="passwordError"
          :maxlength="120"
          @update:model-value="passwordError = ''"
        />
        <ZnSingleLineText
          v-model="confirmation"
          type="password"
          autocomplete="new-password"
          :label="t('users.passwordConfirm')"
          :error="confirmationError"
          :maxlength="120"
          @update:model-value="confirmationError = ''"
        />
      </div>
    </div>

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
import { ZnButton, ZnDialog, ZnIcon, ZnSingleLineText } from '@zn-apps/ui-core'
import { ZnDataForm } from '@zn-apps/ui-data-form'
import { i18n } from '../i18n/index.js'
import { userFormSchema } from '../data/user-schema.js'
import { createUserDraft, normalizeUser, validateUser } from '../helpers/users.js'
import { PASSWORD_MIN_LENGTH, hasPassword } from '../helpers/passwords.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  user: { type: Object, default: null },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const t = (...args) => i18n.global.t(...args)

const formRef = ref(null)
const draft = ref(createUserDraft())
const password = ref('')
const confirmation = ref('')
const passwordError = ref('')
const confirmationError = ref('')
const errors = ref({})

const schema = computed(() => userFormSchema({ t, errors: errors.value }))
const hasStoredPassword = computed(() => hasPassword(props.user))

watch(
  () => [props.modelValue, props.user],
  ([open]) => {
    if (!open) return
    draft.value = props.user
      ? createUserDraft()
      : createUserDraft()
    if (props.user) {
      draft.value = {
        name: props.user.name || '',
        email: props.user.email || '',
        avatar: props.user.avatar || 'person'
      }
    }
    password.value = ''
    confirmation.value = ''
    passwordError.value = ''
    confirmationError.value = ''
    errors.value = {}
  },
  { immediate: true }
)

function onChange(_value, path) {
  if (errors.value[path]) errors.value = { ...errors.value, [path]: '' }
}

/** A blank password keeps the current one (or leaves the user unprotected). */
function validatePasswordFields() {
  passwordError.value = ''
  confirmationError.value = ''
  const value = password.value

  if (!value) return true
  if (value.length < PASSWORD_MIN_LENGTH) {
    passwordError.value = t('users.passwordMin', { min: PASSWORD_MIN_LENGTH })
    return false
  }
  if (value !== confirmation.value) {
    confirmationError.value = t('users.passwordMismatch')
    return false
  }
  return true
}

function handleSave(value) {
  const user = normalizeUser(value)
  const invalid = validateUser(user)
  errors.value = {
    name: invalid.name ? t('errors.name') : '',
    email: invalid.email ? t('errors.email') : ''
  }
  if (Object.keys(invalid).length > 0) return
  if (!validatePasswordFields()) return
  emit('submit', { ...user, password: password.value })
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.user-dialog__notice {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.user-dialog__password {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--md-outline-variant, var(--md-outline));
}

.user-dialog__status {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
}

.user-dialog__password-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}
</style>
