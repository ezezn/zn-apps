<template>
  <ZnScreen :title="t('app.title')" :subtitle="t('gate.subtitle')">
    <div class="user-gate">
      <p v-if="usersStore.loading" class="fin-empty">{{ t('common.loading') }}</p>

      <template v-else>
        <h2 class="user-gate__title">
          {{ usersStore.isEmpty ? t('users.firstTitle') : t('gate.title') }}
        </h2>
        <p class="fin-page__hint">
          {{ usersStore.isEmpty ? t('users.firstHint') : t('gate.hint') }}
        </p>

        <div v-if="!usersStore.isEmpty" class="user-gate__list">
          <ZnCard v-for="user in usersStore.sortedUsers" :key="user.id" variant="filled">
            <div class="user-gate__row">
              <UserAvatar :user="user" :size="44" />
              <div class="user-gate__identity">
                <strong>{{ user.name }}</strong>
                <span>{{ user.email }}</span>
              </div>
              <ZnIcon v-if="requiresPassword(user)" name="lock" :size="18" />
              <ZnButton variant="tonal" :disabled="verifying" @click="choose(user)">
                {{ t('users.enter') }}
              </ZnButton>
            </div>
          </ZnCard>
        </div>

        <ZnRow padding="0" gap="12px" wrap>
          <ZnButton variant="filled" @click="openCreate">
            <template #icon>
              <ZnIcon name="add" :size="18" />
            </template>
            {{ usersStore.isEmpty ? t('users.firstTitle') : t('users.add') }}
          </ZnButton>
        </ZnRow>
      </template>

      <UserDialog
        v-model="createOpen"
        :saving="usersStore.saving"
        @submit="createUser"
      />

      <ZnDialog
        v-model="passwordOpen"
        :title="t('users.passwordRequired')"
        max-width="420px"
      >
        <p class="user-gate__password-hint">{{ t('users.passwordNotice') }}</p>
        <ZnSingleLineText
          v-model="password"
          :label="t('users.password')"
          type="password"
          autocomplete="current-password"
          :error="passwordError"
          @enter="confirmPassword"
        />
        <p v-if="passwordError" class="user-gate__error" role="alert">
          {{ passwordError }}
        </p>

        <template #actions>
          <ZnButton variant="text" @click="closePassword">{{ t('common.cancel') }}</ZnButton>
          <ZnButton variant="filled" :disabled="verifying" @click="confirmPassword">
            {{ t('users.enter') }}
          </ZnButton>
        </template>
      </ZnDialog>
    </div>
  </ZnScreen>
</template>

<script setup>
import { ref } from 'vue'
import {
  ZnButton,
  ZnCard,
  ZnDialog,
  ZnIcon,
  ZnRow,
  ZnScreen,
  ZnSingleLineText
} from '@zn-apps/ui-core'
import { i18n } from '../i18n/index.js'
import { useUsersStore } from '../stores/users.js'
import { useActiveUser } from '../composables/useActiveUser.js'
import { requiresPassword } from '../helpers/passwords.js'
import UserDialog from './UserDialog.vue'
import UserAvatar from './UserAvatar.vue'

const t = (...args) => i18n.global.t(...args)

const usersStore = useUsersStore()
const { selectUser } = useActiveUser()

const createOpen = ref(false)
const passwordOpen = ref(false)
const password = ref('')
const passwordError = ref('')
const pendingUser = ref(null)
const verifying = ref(false)

function openCreate() {
  createOpen.value = true
}

async function createUser(payload) {
  const user = await usersStore.createUser(payload)
  if (!user) return
  createOpen.value = false
  await selectUser(user, payload.password)
}

async function choose(user) {
  if (!requiresPassword(user)) {
    await selectUser(user)
    return
  }
  pendingUser.value = user
  password.value = ''
  passwordError.value = ''
  passwordOpen.value = true
}

async function confirmPassword() {
  if (!pendingUser.value || verifying.value) return
  verifying.value = true
  const accepted = await selectUser(pendingUser.value, password.value)
  verifying.value = false
  if (!accepted) {
    passwordError.value = t('users.wrongPassword')
    return
  }
  closePassword()
}

function closePassword() {
  passwordOpen.value = false
  pendingUser.value = null
  password.value = ''
  passwordError.value = ''
}
</script>

<style scoped>
.user-gate {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 720px;
  margin: 0 auto;
}

.user-gate__title {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 500;
}

.user-gate__list {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}

.user-gate__row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-gate__identity {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  margin-right: auto;
}

.user-gate__identity span {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
}

.user-gate__password-hint {
  margin: 0 0 12px;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.user-gate__error {
  margin: 8px 0 0;
  color: var(--md-error);
  font-size: 0.8125rem;
}
</style>
