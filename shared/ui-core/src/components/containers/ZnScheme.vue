<template>
  <component
    :is="tag"
    :class="[
      'zn-scheme',
      `zn-scheme--${decoration}`,
      { 'zn-scheme--surface': surface }
    ]"
    :style="schemeStyle"
  >
    <slot />
  </component>
</template>

<script setup>
import { useSchemeStyle } from '../../composables/useSchemeStyle.js'
import { isSchemeVariant } from '../../theme/scheme.js'

/**
 * Tints its subtree with a dynamic MD3 scheme. Every `Zn*` control inside
 * inherits the generated `--md-*` tokens through the CSS cascade.
 */
const props = defineProps({
  /** `primary`, `success`, `warning`, `info`, `error`, `neutral` or `default`. */
  scheme: {
    type: String,
    default: 'default',
    validator: isSchemeVariant
  },
  /** Custom seed color; wins over `scheme`. */
  color: { type: String, default: '' },
  /** `container` = expressive pastel surface, `surface` = subtle tint. */
  decoration: {
    type: String,
    default: 'surface',
    validator: (value) => ['container', 'surface'].includes(value)
  },
  /** Paints the wrapper with the scheme surface (otherwise it is transparent). */
  surface: { type: Boolean, default: false },
  tag: { type: String, default: 'div' }
})

const schemeStyle = useSchemeStyle(() => ({
  scheme: props.scheme,
  color: props.color,
  decoration: props.decoration
}))
</script>

<style scoped>
.zn-scheme {
  box-sizing: border-box;
}

.zn-scheme--surface {
  background-color: var(--md-surface);
  color: var(--md-on-surface);
}
</style>
