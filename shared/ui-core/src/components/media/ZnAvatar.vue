<template>
  <span
    class="zn-avatar"
    :class="[`zn-avatar--${shape}`, { 'zn-avatar--empty': !showImage }]"
    :style="avatarStyle"
  >
    <img
      v-if="showImage"
      class="zn-avatar__image"
      :src="src"
      :alt="alt || undefined"
      decoding="async"
      @error="onError"
    />
    <span v-else class="zn-avatar__fallback" aria-hidden="true">
      <slot name="fallback">
        <ZnIcon name="person" :size="fallbackIconSize" />
      </slot>
    </span>
  </span>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import ZnIcon from './ZnIcon.vue'

/**
 * ZnAvatar — imagen de avatar MD3.
 *
 * Acepta cualquier `src` que admita un `<img>`: URL absoluta/relativa, ruta de
 * assets o data URL (`data:image/...;base64,...`). El recorte es cuadrado y
 * centrado (`object-fit: cover`), así que no importa el ratio original.
 *
 * Props:
 *  - src: URL o base64 de la imagen
 *  - alt: texto alternativo; sin él la imagen es decorativa
 *  - size: lado del avatar en px (número) o unidad CSS (string)
 *  - shape: 'circular' | 'rounded' | 'square' (formas Material You)
 */
const props = defineProps({
  /** URL, ruta de asset o data URL (base64) de la imagen. */
  src: {
    type: String,
    default: ''
  },
  /** Texto alternativo. Sin él, el avatar es decorativo. */
  alt: {
    type: String,
    default: ''
  },
  /** Lado del avatar en px (número) o cualquier unidad CSS. */
  size: {
    type: [Number, String],
    default: 40
  },
  /**
   * Forma del contenedor siguiendo Material You:
   * `circular` (círculo), `rounded` (cuadrado redondeado) o `square` (cuadrado).
   * @values circular | rounded | square
   */
  shape: {
    type: String,
    default: 'circular',
    validator: (value) => ['circular', 'rounded', 'square'].includes(value)
  }
})

const failed = ref(false)

watch(
  () => props.src,
  () => {
    failed.value = false
  }
)

const showImage = computed(() => Boolean(props.src) && !failed.value)

const sizeValue = computed(() =>
  typeof props.size === 'number' ? `${props.size}px` : props.size
)

// El icono de reserva escala con el avatar (aprox. 55%) para no quedar perdido.
const fallbackIconSize = computed(() => {
  const side = Number.parseFloat(sizeValue.value)
  if (!Number.isFinite(side)) return 24
  return Math.round(Math.min(Math.max(side * 0.55, 16), 96))
})

const avatarStyle = computed(() => ({
  width: sizeValue.value,
  height: sizeValue.value,
  inlineSize: sizeValue.value,
  blockSize: sizeValue.value
}))

function onError() {
  failed.value = true
}
</script>

<style scoped>
.zn-avatar {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
  background-color: var(--md-surface-variant);
  color: var(--md-on-surface-variant);
  vertical-align: middle;
  user-select: none;
}

.zn-avatar--circular {
  border-radius: 50%;
}

/* Cuadrado redondeado MD3 (~28%): la forma "rounded" de Material You. */
.zn-avatar--rounded {
  border-radius: 28%;
}

.zn-avatar--square {
  border-radius: 4px;
}

.zn-avatar__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.zn-avatar__fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
</style>
