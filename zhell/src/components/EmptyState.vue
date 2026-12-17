<template>
  <div class="empty-state">
    <ZnIcon class="empty-state__icon" :name="icon" :size="48" />
    <p class="empty-state__title">{{ title }}</p>
    <p v-if="description" class="empty-state__description">{{ description }}</p>
    <ZnButton v-if="actionLabel" variant="filled" @click="$emit('action')">
      <template #icon>
        <ZnIcon :name="actionIcon" :size="18" />
      </template>
      {{ actionLabel }}
    </ZnButton>
  </div>
</template>

<script setup>
import { ZnButton, ZnIcon } from '@zn-apps/ui-core'

/**
 * Estado vacío/denegado de Zhell: icono, mensaje y acción opcional, alineado
 * con la convención de secciones vacías del monorepo.
 */
defineProps({
  icon: { type: String, default: 'inbox' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  actionLabel: { type: String, default: '' },
  actionIcon: { type: String, default: 'add' }
})

defineEmits(['action'])
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 32px 16px;
  border: 1px dashed var(--md-outline-variant, var(--md-outline));
  border-radius: 16px;
  text-align: center;
}

.empty-state__icon {
  color: var(--md-on-surface-variant);
  opacity: 0.7;
}

.empty-state__title {
  margin: 0;
  color: var(--md-on-surface);
  font-size: 1rem;
  font-weight: 500;
}

.empty-state__description {
  max-width: 48ch;
  margin: 0 0 8px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}
</style>
