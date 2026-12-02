<template>
  <ZnScreen :title="t('settings.title')" :subtitle="totalBalanceLabel">
    <div class="fin-page">
      <ZnSection :title="t('settings.usersSection')" :columns="1">
        <p class="fin-page__hint">{{ t('settings.usersHint') }}</p>

        <div v-if="activeUser" class="settings-active">
          <ZnIcon :name="activeUser.avatar || 'person'" :size="28" />
          <span class="settings-active__identity">
            <strong>{{ activeUser.name }}</strong>
            <span>{{ activeUser.email }}</span>
          </span>
          <ZnChip :label="t('users.activeBadge')" variant="filter" selected size="small" />
          <ZnButton variant="text" @click="clearActiveUser">
            {{ t('settings.logout') }}
          </ZnButton>
        </div>

        <ul class="settings-users">
          <li v-for="user in usersStore.sortedUsers" :key="user.id" class="settings-users__item">
            <ZnIcon :name="user.avatar || 'person'" :size="22" />
            <span class="settings-users__identity">
              <strong>{{ user.name }}</strong>
              <span>{{ user.email }}</span>
            </span>
            <ZnButton
              variant="text"
              icon-only
              :aria-label="t('common.edit')"
              :title="t('common.edit')"
              @click="openEdit(user)"
            >
              <ZnIcon name="edit" :size="20" />
            </ZnButton>
            <ZnButton
              variant="text"
              icon-only
              :aria-label="t('common.delete')"
              :title="t('common.delete')"
              @click="removeUser(user)"
            >
              <ZnIcon name="delete" :size="20" />
            </ZnButton>
          </li>
        </ul>

        <ZnRow padding="0" gap="12px" wrap>
          <ZnButton variant="outlined" @click="openCreate">
            <template #icon>
              <ZnIcon name="add" :size="18" />
            </template>
            {{ t('users.add') }}
          </ZnButton>
        </ZnRow>

        <UserDialog
          v-model="dialogOpen"
          :user="editing"
          :saving="usersStore.saving"
          @submit="submitUser"
        />
      </ZnSection>

      <ZnSection :title="t('settings.languageSection')" :columns="1">
        <ZnSwitch
          :model-value="useSystem"
          :label-left="t('settings.useSystemLanguage')"
          @update:model-value="setUseSystem"
        />
        <ZnSelect
          :model-value="locale"
          :label="t('settings.language')"
          :options="languageOptions"
          :disabled="useSystem"
          @update:model-value="setLocale"
        />
      </ZnSection>

      <ZnSection :title="t('settings.themeSection')" :columns="1">
        <ZnSelect
          :model-value="preference"
          :label="t('settings.theme')"
          :options="themeOptions"
          @update:model-value="setPreference"
        />
      </ZnSection>

      <ZnSection :title="t('settings.currencySection')" :columns="1">
        <p class="fin-page__hint">{{ t('settings.currencyHint') }}</p>
        <ZnSelect
          :model-value="currency"
          :label="t('settings.currency')"
          :options="currencyOptions"
          @update:model-value="setCurrencyPreference"
        />
        <p class="fin-page__hint">{{ t('settings.currencyDisplayHint') }}</p>
        <ZnSelect
          :model-value="currencyDisplay"
          :label="t('settings.currencyDisplay')"
          :options="currencyDisplayOptions"
          @update:model-value="setCurrencyDisplayPreference"
        />
      </ZnSection>

      <ZnSection :title="t('settings.backupSection')" :columns="1">
        <p class="fin-page__hint">{{ t('settings.backupHint') }}</p>

        <ZnRow padding="0" gap="12px" wrap>
          <ZnButton variant="outlined" @click="exportBackup">
            <template #icon>
              <ZnIcon name="download" :size="18" />
            </template>
            {{ t('settings.backupExport') }}
          </ZnButton>
          <ZnButton variant="outlined" @click="pickRestore">
            <template #icon>
              <ZnIcon name="upload" :size="18" />
            </template>
            {{ t('settings.backupRestore') }}
          </ZnButton>
        </ZnRow>

        <input
          ref="fileInput"
          class="settings-backup__input"
          type="file"
          accept="application/json,.json"
          @change="restoreFromFile"
        />

        <ZnAlert
          v-if="backupFeedback"
          :variant="backupFeedback.type"
          :model-value="true"
          :dismissible="false"
        >
          {{ backupFeedback.message }}
        </ZnAlert>
      </ZnSection>
    </div>
  </ZnScreen>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  ZnAlert,
  ZnButton,
  ZnChip,
  ZnIcon,
  ZnRow,
  ZnScreen,
  ZnSection,
  ZnSelect,
  ZnSwitch,
  useDialogs
} from '@zn-apps/ui-core'
import { i18n } from '../i18n/index.js'
import { useFinanceData } from '../composables/useFinanceData.js'
import { useActiveUser } from '../composables/useActiveUser.js'
import { useAppLocale } from '../composables/useAppLocale.js'
import { useAppTheme } from '../composables/useAppTheme.js'
import {
  useMoney,
  setCurrencyPreference,
  setCurrencyDisplayPreference
} from '../composables/useMoney.js'
import { useTotalBalanceLabel } from '../composables/useTotalBalanceLabel.js'
import { backupRepository } from '../db/backupRepository.js'
import { backupCounts, backupFileName, parseBackup } from '../helpers/backup.js'
import { downloadJson, readFileText } from '../helpers/download.js'
import UserDialog from '../components/UserDialog.vue'

const t = (...args) => i18n.global.t(...args)
const { confirm } = useDialogs()
const { usersStore, loadAll } = useFinanceData()
const totalBalanceLabel = useTotalBalanceLabel()
const { activeUser, clearActiveUser } = useActiveUser()
const { useSystem, locale, setUseSystem, setLocale } = useAppLocale()
const { preference, setPreference } = useAppTheme()
const { currency, currencyDisplay } = useMoney()

const dialogOpen = ref(false)
const editing = ref(null)
const fileInput = ref(null)
const backupFeedback = ref(null)

const BACKUP_ERROR_KEYS = {
  'invalid-json': 'backupInvalidJson',
  'invalid-format': 'backupInvalidFormat',
  'wrong-app': 'backupWrongApp',
  'newer-version': 'backupNewerVersion'
}

const languageOptions = computed(() => [
  { value: 'en', label: t('settings.english') },
  { value: 'es', label: t('settings.spanish') }
])

const themeOptions = computed(() => [
  { value: 'system', label: t('settings.themeSystem') },
  { value: 'light', label: t('settings.themeLight') },
  { value: 'dark', label: t('settings.themeDark') }
])

const currencyDisplayOptions = computed(() => [
  { value: 'code', label: t('settings.currencyDisplayCode') },
  { value: 'symbol', label: t('settings.currencyDisplaySymbol') }
])

const currencyOptions = [
  { value: 'USD', label: 'USD' },
  { value: 'ARS', label: 'ARS' },
  { value: 'EUR', label: 'EUR' },
  { value: 'MXN', label: 'MXN' }
]

function openCreate() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(user) {
  editing.value = user
  dialogOpen.value = true
}

async function submitUser(payload) {
  const saved = editing.value
    ? await usersStore.updateUser(editing.value.id, payload)
    : await usersStore.createUser(payload)
  if (saved) dialogOpen.value = false
}

async function removeUser(user) {
  const accepted = await confirm(t('users.deleteConfirm', { name: user.name }), {
    title: t('users.deleteTitle'),
    confirmText: t('common.delete'),
    cancelText: t('common.cancel')
  })
  if (!accepted) return

  const wasActive = activeUser.value?.id === user.id
  const removed = await usersStore.removeUser(user.id)
  if (removed && wasActive) clearActiveUser()
}

async function exportBackup() {
  backupFeedback.value = null
  try {
    const data = await backupRepository.exportAll()
    downloadJson(backupFileName(), data)
    backupFeedback.value = {
      type: 'success',
      message: t('settings.backupExported', backupCounts(data))
    }
  } catch {
    backupFeedback.value = { type: 'error', message: t('settings.backupFailed') }
  }
}

function pickRestore() {
  backupFeedback.value = null
  fileInput.value?.click()
}

async function restoreFromFile(event) {
  const file = event.target?.files?.[0]
  if (event.target) event.target.value = ''
  if (!file) return

  let text = ''
  try {
    text = await readFileText(file)
  } catch {
    backupFeedback.value = { type: 'error', message: t('settings.backupReadError') }
    return
  }

  const { data, error } = parseBackup(text)
  if (error) {
    backupFeedback.value = {
      type: 'error',
      message: t(`settings.${BACKUP_ERROR_KEYS[error] || 'backupFailed'}`)
    }
    return
  }

  const accepted = await confirm(t('settings.backupRestoreMessage', backupCounts(data)), {
    title: t('settings.backupRestoreTitle'),
    confirmText: t('common.confirm'),
    cancelText: t('common.cancel')
  })
  if (!accepted) return

  try {
    const restored = await backupRepository.restoreAll(data)
    // The backup may carry other users and passwords: lock the profile again.
    clearActiveUser()
    await loadAll({ force: true })
    backupFeedback.value = {
      type: 'success',
      message: t('settings.backupRestored', restored)
    }
  } catch {
    backupFeedback.value = { type: 'error', message: t('settings.backupFailed') }
  }
}

onMounted(() => {
  usersStore.load()
})
</script>

<style scoped>
.settings-active,
.settings-users__item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.settings-active {
  padding: 12px 14px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 12px;
  background: var(--md-surface-container-low, var(--md-surface));
}

.settings-active__identity,
.settings-users__identity {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  margin-right: auto;
}

.settings-active__identity span,
.settings-users__identity span {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
}

.settings-users {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.settings-users__item {
  padding: 8px 0;
  border-bottom: 1px solid var(--md-outline-variant, var(--md-outline));
}

.settings-backup__input {
  display: none;
}
</style>
