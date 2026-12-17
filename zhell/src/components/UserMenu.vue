<template>
  <div ref="rootRef" class="user-menu">
    <button
      type="button"
      class="user-menu__trigger"
      :aria-label="t('userMenu.buttonLabel', { name: session.user.name })"
      :title="t('userMenu.buttonLabel', { name: session.user.name })"
      aria-haspopup="menu"
      :aria-expanded="open ? 'true' : 'false'"
      @click="toggle"
    >
      <ZnAvatar :size="28" shape="circular" />
      <span class="user-menu__name">{{ session.user.name }}</span>
      <ZnIcon name="arrow_drop_down" :size="20" class="user-menu__caret" :class="{ 'user-menu__caret--open': open }" />
    </button>

    <div v-if="open" class="user-menu__panel" role="menu">
      <div class="user-menu__header">
        <strong class="user-menu__header-name">{{ session.user.name }}</strong>
        <span class="user-menu__header-role">{{ t(`common.roles.${session.user.role}`) }}</span>
      </div>

      <button type="button" role="menuitem" class="user-menu__item" @click="openSwitch">
        <ZnIcon name="swap_horiz" :size="18" />
        <span>{{ t('userMenu.switchUser') }}</span>
      </button>

      <button v-if="session.isAdmin" type="button" role="menuitem" class="user-menu__item" @click="openManage">
        <ZnIcon name="manage_accounts" :size="18" />
        <span>{{ t('userMenu.manageUsers') }}</span>
      </button>
    </div>

    <UserSwitchDialog v-model="switchOpen" />
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ZnAvatar, ZnIcon } from '@zn-apps/ui-core'
import { i18n } from '../i18n/index.js'
import { useSessionStore } from '../stores/session.js'
import UserSwitchDialog from './UserSwitchDialog.vue'

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const session = useSessionStore()

const open = ref(false)
const switchOpen = ref(false)
const rootRef = ref(null)

function toggle() {
  open.value = !open.value
}

function close() {
  open.value = false
}

function openSwitch() {
  close()
  switchOpen.value = true
}

function openManage() {
  close()
  router.push({ name: 'users' })
}

function onDocumentPointerDown(event) {
  if (!open.value) return
  if (rootRef.value && !rootRef.value.contains(event.target)) close()
}

function onDocumentKeydown(event) {
  if (open.value && event.key === 'Escape') close()
}

watch(open, (value) => {
  if (typeof document === 'undefined') return
  if (value) {
    document.addEventListener('pointerdown', onDocumentPointerDown)
    document.addEventListener('keydown', onDocumentKeydown)
  } else {
    document.removeEventListener('pointerdown', onDocumentPointerDown)
    document.removeEventListener('keydown', onDocumentKeydown)
  }
})

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onDocumentKeydown)
})
</script>

<style scoped>
.user-menu {
  position: relative;
  display: inline-flex;
}

.user-menu__trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 220px;
  min-height: 40px;
  padding: 4px 8px 4px 6px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 100px;
  background: var(--md-surface-container-low);
  color: var(--md-on-surface);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.user-menu__trigger:hover,
.user-menu__trigger[aria-expanded='true'] {
  background: var(--md-surface-container-high);
}

.user-menu__trigger:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.user-menu__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-menu__caret {
  flex: 0 0 auto;
  color: var(--md-on-surface-variant);
  transition: transform 0.15s ease;
}

.user-menu__caret--open {
  transform: rotate(180deg);
}

.user-menu__panel {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: min(240px, calc(100vw - 32px));
  padding: 8px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 16px;
  background: var(--md-surface-container);
  color: var(--md-on-surface);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16);
}

.user-menu__header {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px 10px;
  border-bottom: 1px solid var(--md-outline-variant, var(--md-outline));
  margin-bottom: 4px;
}

.user-menu__header-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  font-weight: 600;
}

.user-menu__header-role {
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
}

.user-menu__item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}

.user-menu__item:hover {
  background: color-mix(in srgb, var(--md-on-surface) 8%, transparent);
}

.user-menu__item:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

@media (max-width: 600px) {
  .user-menu__name {
    display: none;
  }
}
</style>
