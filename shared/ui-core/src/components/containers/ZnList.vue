<template>
  <component :is="tag" class="zn-list" :class="{ 'zn-list--divided': divided }" :role="role">
    <slot />
  </component>
</template>

<script setup>
import { provide, toRef } from 'vue'

/**
 * ZnList — contenedor de listas Material You.
 *
 * Renderiza la lista (`ul` por defecto) y aplica la separación vertical de MD3.
 * El contenido son `ZnListItem`; `role` permite reutilizarlo como `listbox`
 * (opciones de un select) sin cambiar el marcado.
 *
 * `condensed` hereda a los `ZnListItem` de la lista y reduce la altura y el
 * relleno de cada fila, para listas densas de datos (movimientos, contactos).
 */
const props = defineProps({
  /** Etiqueta del contenedor (`ul`, `ol`, `div`…). */
  tag: { type: String, default: 'ul' },
  /** Línea divisoria entre elementos. */
  divided: { type: Boolean, default: false },
  /** Rol ARIA del contenedor (`list`, `listbox`…). */
  role: { type: String, default: 'list' },
  /** Filas más bajas y con menos relleno (se hereda a los `ZnListItem`). */
  condensed: { type: Boolean, default: false }
})

// Los hijos leen la densidad del contenedor; cada item puede sobrescribirla.
provide('znListCondensed', toRef(props, 'condensed'))
</script>

<style scoped>
.zn-list {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--md-on-surface);
}

.zn-list--divided :deep(.zn-list-item + .zn-list-item) {
  border-top: 1px solid var(--md-outline-variant, var(--md-outline));
}
</style>
