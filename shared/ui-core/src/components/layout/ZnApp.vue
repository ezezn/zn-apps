<template>
  <div :class="['zn-app-root', computedMode]" :style="themeStyle">
    <slot />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, provide } from 'vue'
import { colorSchemeVars } from '../../theme/colorScheme.js'
import {
  resolveThemeSeeds,
  semanticSchemeVars,
  schemeRegistryKey
} from '../../theme/scheme.js'

const props = defineProps({
  mode: {
    type: String,
    default: 'system', // Opciones: 'light' | 'dark' | 'system'
    validator: (value) => ['light', 'dark', 'system'].includes(value)
  },
  /**
   * Seed color for the whole app. The full MD3 scheme (primary, surfaces,
   * containers, outlines and semantic roles) is generated from it.
   */
  color: { type: String, default: '' },
  /** App-wide scheme variant (`primary`, `success`, `warning`, `info`, `error`, `neutral`). */
  scheme: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'primary', 'success', 'warning', 'info', 'error', 'neutral'].includes(value)
  },
  /** Custom seeds for the semantic schemes: `{ success, warning, info, error }`. */
  schemes: { type: Object, default: null }
})

// Estado reactivo para la preferencia del sistema operativo
const systemIsDark = ref(false)
let mediaQuery = null

const updateSystemTheme = (e) => {
  systemIsDark.value = e.matches
}

// Determina el tema final basándose en la prop o en el sistema
const computedMode = computed(() => {
  if (props.mode === 'system') {
    return systemIsDark.value ? 'zn-theme-dark' : 'zn-theme-light'
  }
  return props.mode === 'dark' ? 'zn-theme-dark' : 'zn-theme-light'
})

const themeSeeds = computed(() =>
  resolveThemeSeeds({ color: props.color, scheme: props.scheme, schemes: props.schemes })
)

// Nested controls resolve `scheme="success"` against these seeds.
provide(schemeRegistryKey, computed(() => themeSeeds.value.seeds))

const themeStyle = computed(() => {
  const { rootSeed, seeds } = themeSeeds.value
  const mode = computedMode.value === 'zn-theme-dark' ? 'dark' : 'light'
  const vars = {}
  // Without a custom seed the default MD3 palette comes from `global.css`; a
  // `color`, `scheme` or `schemes` prop generates the corresponding tokens.
  if (rootSeed) Object.assign(vars, colorSchemeVars(rootSeed, { mode, decoration: 'root' }))
  if (rootSeed || props.schemes) Object.assign(vars, semanticSchemeVars(seeds, { mode }))
  return vars
})

// ==========================================================================
// OPERACIÓN TRANSPARENTE: Sincronización automática con el body del navegador
// ==========================================================================
watch(computedMode, (newClass, oldClass) => {
  if (typeof document !== 'undefined') {
    // Limpiamos la clase anterior si existía para evitar duplicados
    if (oldClass) document.body.classList.remove(oldClass)
    // Inyectamos la nueva clase evaluada directamente en la raíz física del DOM
    document.body.classList.add(newClass)
  }
}, { immediate: true })

onMounted(() => {
  if (typeof window !== 'undefined') {
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    systemIsDark.value = mediaQuery.matches
    mediaQuery.addEventListener('change', updateSystemTheme)
  }
})

onUnmounted(() => {
  if (mediaQuery) {
    mediaQuery.removeEventListener('change', updateSystemTheme)
  }
  // Limpieza preventiva al destruir el componente raíz
  if (typeof document !== 'undefined') {
    document.body.classList.remove('zn-theme-light', 'zn-theme-dark')
  }
})
</script>

<style>
/* ==========================================================================
   ESTILOS DE COBERTURA TOTAL PARA EL BODY NATIVO
   ========================================================================== */
body {
  margin: 0;
  padding: 0;
  /* Al estar la clase zn-theme-* en el body, estas variables se resolverán inmediatamente */
  background-color: var(--md-background);
  color: var(--md-on-background);
  transition: background-color 0.3s ease, color 0.3s ease;
}

.zn-app-root {
  min-height: 100dvh;
  width: 100%;
  background-color: var(--md-background);
  color: var(--md-on-background);
  transition: background-color 0.3s ease, color 0.3s ease;
}

/*
 * Theme tokens live in `global.css` (`:root` for light, `.zn-theme-dark` for
 * dark). `themeStyle` only adds generated tokens when the app sets a custom
 * `color`, `scheme` or `schemes`; there is no second hardcoded palette here.
 */
</style>
