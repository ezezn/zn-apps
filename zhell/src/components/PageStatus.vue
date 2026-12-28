<template>
  <div class="state">
    <p v-if="loading" class="state__text">{{ loadingText }}</p>
    <ZnAlert v-else-if="error" variant="error" :dismissible="false">{{ error }}</ZnAlert>
    <slot v-else />
  </div>
</template>

<script setup>
import { ZnAlert } from '@zn-apps/ui-core'

/**
 * Estado de pantalla completa para las páginas de colección: carga, error y,
 * si no hay ninguno de los dos, el contenido del slot (estados vacíos o de
 * acceso denegado).
 */
defineProps({
  loading: { type: Boolean, default: false },
  loadingText: { type: String, default: '' },
  /** Mensaje ya traducido; si está vacío se muestra el slot. */
  error: { type: String, default: '' }
})
</script>

<style scoped>
.state {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px 0;
}

.state__text {
  margin: 0;
  padding: 32px 16px;
  color: var(--md-on-surface-variant);
  text-align: center;
}
</style>
