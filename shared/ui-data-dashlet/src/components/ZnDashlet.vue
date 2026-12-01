<script setup>
import { computed } from 'vue'
import { ZnCard } from '@zn-apps/ui-core'

/**
 * ZnDashlet - Tarjeta dashboard para contenido flexible.
 *
 * Reutiliza `ZnCard` de `ui-core` como contenedor MD3: la variante se traduce
 * en un esquema dinámico (`scheme`) que genera fondo, texto e iconos con
 * contraste WCAG, escalado al tema claro/oscuro activo.
 *
 * Props:
 *  - variant: 'primary' | 'warning' | 'info' | 'success' | 'error' | 'neutral'
 *  - filled: boolean - si la card debe llenarse con el color de la variante
 *  - height: number - altura en px (opcional)
 *  - class: string - clase CSS adicional
 *
 * The default slot contains the dashboard widget content.
 */
const props = defineProps({
  /** Variant color scheme. Uses MD3 semantic colors. */
  variant: {
    type: String,
    validator: (v) =>
      ['primary', 'warning', 'info', 'success', 'error', 'neutral'].includes(v),
    default: 'neutral'
  },
  /** Whether the card should be filled with the variant color. */
  filled: {
    type: Boolean,
    default: true
  },
  /** Height in pixels (defaults to MD3 card height). */
  height: {
    type: Number,
    default: 120
  }
})

const rootStyle = computed(() => ({
  height: `${props.height}px`,
  ...(props.filled ? {} : { background: 'transparent', color: 'inherit' })
}))
</script>

<template>
  <ZnCard
    variant="filled"
    :scheme="props.filled ? props.variant : 'default'"
    class="zn-dashlet"
    :class="[`zn-dashlet--${props.variant}`, { 'zn-dashlet--outline': !props.filled }]"
    :style="rootStyle"
  >
    <slot />
  </ZnCard>
</template>

<style scoped>
.zn-dashlet {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  font-size: 0.875rem;
}

/* El contenido de ZnCard ocupa toda la altura disponible de la card. */
.zn-dashlet :deep(.zn-card__content) {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  justify-content: space-between;
  min-height: 0;
  box-sizing: border-box;
}

/* Outline mode (filled=false): keeps the theme surface and current text. */
.zn-dashlet.zn-dashlet--outline {
  border: 1px solid var(--md-outline-variant, #cac4d0);
}
</style>
