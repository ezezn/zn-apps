<template>
  <ZnDialog
    :model-value="modelValue"
    :title="user ? t('users.editTitle') : t('users.newTitle')"
    max-width="560px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <p class="user-dialog__notice">{{ t('users.passwordNotice') }}</p>

    <div class="user-dialog__avatar">
      <ZnAvatar :src="avatarSrc" :size="72" shape="circular">
        <template #fallback><ZnIcon name="person" :size="36" /></template>
      </ZnAvatar>
      <div class="user-dialog__avatar-options" role="radiogroup" :aria-label="t('users.avatar')">
        <button
          v-for="option in AVATAR_OPTIONS"
          :key="option.id"
          type="button"
          class="avatar-option"
          :class="{ 'avatar-option--selected': avatar === option.value }"
          role="radio"
          :aria-checked="avatar === option.value ? 'true' : 'false'"
          :title="t(option.labelKey)"
          @click="avatar = option.value"
        >
          <ZnAvatar :src="option.value" :alt="t(option.labelKey)" :size="40" shape="circular" />
        </button>
        <button
          type="button"
          class="avatar-option"
          :class="{ 'avatar-option--selected': avatar === DEFAULT_AVATAR }"
          role="radio"
          :aria-checked="avatar === DEFAULT_AVATAR ? 'true' : 'false'"
          :title="t('users.avatarNone')"
          @click="avatar = DEFAULT_AVATAR"
        >
          <ZnAvatar :size="40" shape="circular">
            <template #fallback><ZnIcon name="person" :size="22" /></template>
          </ZnAvatar>
        </button>
      </div>
    </div>
    <p class="user-dialog__avatar-hint">{{ t('users.avatarHint') }}</p>

    <div class="user-dialog__upload">
      <input
        ref="fileInput"
        class="user-dialog__file"
        type="file"
        accept="image/*"
        @change="pickAvatarFile"
      />
      <ZnButton variant="outlined" @click="fileInput?.click()">
        <template #icon>
          <ZnIcon name="add_photo_alternate" :size="18" />
        </template>
        {{ t('users.uploadAvatar') }}
      </ZnButton>
    </div>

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

  <ZnDialog
    v-model="cropOpen"
    :title="t('users.cropTitle')"
    max-width="480px"
    @update:model-value="onCropDialogChange"
  >
    <p class="user-dialog__notice">{{ t('users.cropHint') }}</p>
    <ZnImageCropper
      v-if="cropSource"
      ref="cropperRef"
      :src="cropSource"
      :aspect="1"
      :shapes="['circle']"
      shape="circle"
      :output-width="256"
      :show-actions="false"
      :labels="cropLabels"
    />

    <template #actions>
      <ZnButton variant="text" @click="closeCrop">{{ t('common.cancel') }}</ZnButton>
      <ZnButton variant="filled" @click="applyCrop">{{ t('users.cropApply') }}</ZnButton>
    </template>
  </ZnDialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ZnAvatar, ZnButton, ZnDialog, ZnIcon, ZnSingleLineText } from '@zn-apps/ui-core'
import { ZnDataForm } from '@zn-apps/ui-data-form'
import { ZnImageCropper } from '@zn-apps/ui-media'
import { i18n } from '../i18n/index.js'
import { userFormSchema } from '../data/user-schema.js'
import { createUserDraft, normalizeUser, validateUser } from '../helpers/users.js'
import { AVATAR_OPTIONS, DEFAULT_AVATAR, isAvatarImage } from '../data/avatars.js'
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
const avatar = ref(DEFAULT_AVATAR)
const fileInput = ref(null)
const cropperRef = ref(null)
const cropOpen = ref(false)
const cropSource = ref('')

const cropLabels = computed(() => ({
  zoom: t('users.cropZoom'),
  zoomIn: t('users.cropZoomIn'),
  zoomOut: t('users.cropZoomOut'),
  reset: t('users.cropReset'),
  crop: t('users.cropApply'),
  cancel: t('common.cancel')
}))

const avatarSrc = computed(() => (isAvatarImage(avatar.value) ? avatar.value : ''))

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
        avatar: props.user.avatar || DEFAULT_AVATAR
      }
    }
    avatar.value = props.user?.avatar || DEFAULT_AVATAR
    password.value = ''
    confirmation.value = ''
    passwordError.value = ''
    confirmationError.value = ''
    errors.value = {}
    closeCrop()
  },
  { immediate: true }
)

/** Lee la imagen elegida y abre el recorte; el avatar se aplica al confirmar. */
function pickAvatarFile(event) {
  const file = event.target?.files?.[0]
  if (event.target) event.target.value = ''
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    cropSource.value = String(reader.result || '')
    cropOpen.value = Boolean(cropSource.value)
  }
  reader.readAsDataURL(file)
}

async function applyCrop() {
  const result = await cropperRef.value?.save()
  if (!result) return
  avatar.value = result.dataUrl
  closeCrop()
}

function closeCrop() {
  cropOpen.value = false
  cropSource.value = ''
}

function onCropDialogChange(open) {
  if (!open) closeCrop()
}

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
  const user = normalizeUser({ ...value, avatar: avatar.value })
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
  closeCrop()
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

.user-dialog__avatar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.user-dialog__avatar-hint {
  margin: -12px 0 16px;
  color: var(--md-on-surface-variant);
  font-size: 0.78rem;
}

.user-dialog__avatar-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.user-dialog__upload {
  margin: -8px 0 16px;
}

.user-dialog__file {
  display: none;
}

.avatar-option {
  display: inline-flex;
  padding: 2px;
  border: 2px solid transparent;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}

.avatar-option:hover {
  border-color: var(--md-outline-variant, var(--md-outline));
}

.avatar-option--selected {
  border-color: var(--md-primary);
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
