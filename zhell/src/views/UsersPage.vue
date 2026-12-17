<template>
  <ZnScreen :title="t('users.manageTitle')" :subtitle="t('users.pageSubtitle')">
    <template #actions>
      <ZnButton variant="text" @click="goHome">
        <template #icon>
          <ZnIcon name="arrow_back" :size="18" />
        </template>
        {{ t('users.backHome') }}
      </ZnButton>
    </template>

    <div class="users-page">
      <ZnAlert v-if="error" variant="error" :dismissible="false">{{ t(error) }}</ZnAlert>

      <p class="hint">{{ t('users.manageHint') }}</p>

      <ZnSection :title="t('users.listTitle')" :columns="1">
        <div class="user-list">
          <div v-for="item in session.users" :key="item.id" class="user-row">
            <ZnAvatar :size="36" shape="circular" />
            <div class="user-row__text">
              <span class="user-row__name">{{ item.name }}</span>
              <span class="user-row__meta">{{ item.id }}</span>
            </div>
            <div class="user-row__role">
              <ZnSelect
                :model-value="item.role"
                :options="roleOptions"
                variant="outlined"
                size="small"
                :label="t('users.role')"
                @update:model-value="updateRole(item, $event)"
              />
            </div>
            <ZnButton
              variant="text"
              icon-only
              :aria-label="t('users.remove')"
              :title="t('users.remove')"
              @click="askRemove(item)"
            >
              <ZnIcon name="delete" :size="18" />
            </ZnButton>
          </div>
        </div>
      </ZnSection>

      <ZnSection :title="t('users.createTitle')" :columns="1">
        <div class="create-form">
          <ZnSingleLineText
            v-model="draft.id"
            :label="t('users.id')"
            variant="outlined"
            required
          />
          <ZnSingleLineText
            v-model="draft.name"
            :label="t('users.name')"
            variant="outlined"
          />
          <ZnSelect
            :model-value="draft.role"
            :options="roleOptions"
            variant="outlined"
            :label="t('users.role')"
            @update:model-value="draft.role = $event"
          />
        </div>
        <p class="create-hint">{{ t(`users.roleHints.${draft.role}`) }}</p>
        <div class="create-actions">
          <ZnButton variant="filled" @click="addUser">
            <template #icon>
              <ZnIcon name="person_add" :size="18" />
            </template>
            {{ t('users.add') }}
          </ZnButton>
        </div>
      </ZnSection>
    </div>

    <ZnDialog
      :model-value="removeTarget !== null"
      :title="t('users.remove')"
      max-width="420px"
      @update:model-value="removeTarget = null"
    >
      <p class="hint">{{ t('users.removeMessage', { name: removeTarget?.name ?? '' }) }}</p>
      <template #actions>
        <ZnButton variant="text" @click="removeTarget = null">{{ t('common.cancel') }}</ZnButton>
        <ZnButton variant="filled" @click="confirmRemove">{{ t('users.remove') }}</ZnButton>
      </template>
    </ZnDialog>
  </ZnScreen>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ZnAlert,
  ZnAvatar,
  ZnButton,
  ZnDialog,
  ZnIcon,
  ZnScreen,
  ZnSection,
  ZnSelect,
  ZnSingleLineText
} from '@zn-apps/ui-core'
import { i18n } from '../i18n/index.js'
import { useSessionStore } from '../stores/session.js'
import { USER_ROLES } from '../helpers/users.js'

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const session = useSessionStore()

const error = ref('')
const removeTarget = ref(null)
const draft = reactive({ id: '', name: '', role: 'user' })

const roleOptions = computed(() =>
  USER_ROLES.map((role) => ({ value: role, label: t(`common.roles.${role}`) }))
)

function goHome() {
  router.push({ name: 'home' })
}

function updateRole(item, role) {
  error.value = ''
  const result = session.updateUser(item.id, { role })
  if (!result?.ok) error.value = result?.error ?? 'users.forbidden'
}

function addUser() {
  error.value = ''
  const result = session.createUser({
    id: draft.id,
    name: draft.name,
    role: draft.role
  })
  if (!result?.ok) {
    error.value = result?.error ?? 'users.forbidden'
    return
  }
  draft.id = ''
  draft.name = ''
  draft.role = 'user'
}

function askRemove(item) {
  error.value = ''
  removeTarget.value = item
}

function confirmRemove() {
  if (!removeTarget.value) return
  const result = session.removeUser(removeTarget.value.id)
  if (!result?.ok) error.value = result?.error ?? 'users.forbidden'
  removeTarget.value = null
}

onMounted(() => {
  if (!session.isAdmin) router.replace({ name: 'home' })
})
</script>

<style scoped>
.users-page {
  display: flex;
  flex-direction: column;
  max-width: 760px;
  margin: 0 auto;
}

.hint {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}

.user-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-row__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.user-row__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.9375rem;
  font-weight: 500;
}

.user-row__meta {
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
}

.user-row__role {
  width: 160px;
  flex: 0 0 auto;
}

.create-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.create-hint {
  margin: 8px 0 0;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
}

.create-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

@media (max-width: 600px) {
  .user-row {
    flex-wrap: wrap;
  }

  .user-row__role {
    width: 100%;
    order: 4;
  }
}
</style>
