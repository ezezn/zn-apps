<template>
  <ZnDialog
    :model-value="modelValue"
    :title="t('users.switchTitle')"
    max-width="520px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <p class="hint">{{ t('users.switchHint') }}</p>

    <div class="user-list" role="listbox">
      <button
        v-for="item in session.users"
        :key="item.id"
        type="button"
        role="option"
        class="user-row"
        :class="{ 'user-row--active': item.id === session.user.id }"
        :aria-selected="item.id === session.user.id ? 'true' : 'false'"
        @click="choose(item)"
      >
        <ZnAvatar :size="36" shape="circular" />
        <span class="user-row__text">
          <span class="user-row__name">{{ item.name }}</span>
          <span class="user-row__meta">{{ item.id }} · {{ t(`common.roles.${item.role}`) }}</span>
        </span>
        <ZnIcon v-if="item.id === session.user.id" name="check" :size="20" />
      </button>

      <p v-if="session.users.length === 0" class="empty">{{ t('users.notFound') }}</p>
    </div>

    <template #actions>
      <ZnButton variant="text" @click="$emit('update:modelValue', false)">
        {{ t('common.close') }}
      </ZnButton>
    </template>
  </ZnDialog>
</template>

<script setup>
import { ZnAvatar, ZnButton, ZnDialog, ZnIcon } from '@zn-apps/ui-core'
import { i18n } from '../i18n/index.js'
import { useSessionStore } from '../stores/session.js'

defineProps({
  modelValue: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue'])
const t = (...args) => i18n.global.t(...args)
const session = useSessionStore()

function choose(item) {
  session.setUser(item.id)
  emit('update:modelValue', false)
}
</script>

<style scoped>
.hint {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}

.user-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 8px 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--md-on-surface);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.user-row:hover {
  background: color-mix(in srgb, var(--md-on-surface) 8%, transparent);
}

.user-row--active {
  background: var(--md-secondary-container);
  color: var(--md-on-secondary-container);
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
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
}

.empty {
  margin: 0;
  padding: 16px;
  color: var(--md-on-surface-variant);
  text-align: center;
}
</style>
