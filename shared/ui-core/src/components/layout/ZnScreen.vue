<template>
  <section
    class="zn-screen"
    :class="{ 'zn-screen--wco': isWindowTitlebar }"
    :style="schemeStyle"
  >
    <ZnScrollArea class="zn-screen__scroll-area" :label="title || 'Contenido de pantalla'">
      <div ref="sentinelRef" class="zn-screen__sentinel"></div>

      <header
        v-if="title || subtitle || $slots.title || $slots.icon || $slots.actions || showMenuButton"
        :class="[
          'zn-screen__header',
          { 'zn-screen__header--scrolled': isScrolled }
        ]"
      >
        <div class="zn-screen__branding">
          <button
            v-if="showMenuButton"
            type="button"
            class="zn-screen__menu"
            :aria-label="menuLabel"
            aria-haspopup="dialog"
            :aria-expanded="navigation.isDrawerOpen?.value ? 'true' : 'false'"
            @click="navigation.openDrawer"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
            </svg>
          </button>
          <div v-if="$slots.icon" class="zn-screen__icon">
            <slot name="icon" />
          </div>

          <div class="zn-screen__heading">
            <h1 v-if="$slots.title || title" class="zn-screen__title">
              <slot name="title">{{ title }}</slot>
            </h1>
            <p v-if="subtitle" class="zn-screen__subtitle">{{ subtitle }}</p>
          </div>
        </div>

        <div v-if="$slots.actions" class="zn-screen__actions">
          <slot name="actions" />
        </div>
      </header>

      <div class="zn-screen__content">
        <slot />
      </div>
    </ZnScrollArea>
  </section>
</template>

<script setup>
import { computed, inject, ref, onMounted, onUnmounted } from 'vue'
import { screenNavigationKey } from './screenNavigation.js'
import { useWindowControlsOverlay } from '../../composables/useWindowControlsOverlay.js'
import ZnScrollArea from './ZnScrollArea.vue'
import { useSchemeStyle } from '../../composables/useSchemeStyle.js'
import { isSchemeVariant } from '../../theme/scheme.js'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  menuLabel: {
    type: String,
    default: 'Abrir navegación'
  },
  /** Page-wide color scheme; every control inside inherits its tokens. */
  scheme: {
    type: String,
    default: 'default',
    validator: isSchemeVariant
  },
  /** Custom seed color; wins over `scheme`. */
  color: { type: String, default: '' }
})

const schemeStyle = useSchemeStyle(() => ({ scheme: props.scheme, color: props.color }))

const isScrolled = ref(false)
const sentinelRef = ref(null)
const navigation = inject(screenNavigationKey, null)
// Mobile con contenido en foco: la navegación vive en el drawer del layout, así
// que el header ofrece el botón hamburguesa. El master no lo muestra (el layout
// lo oculta por CSS) para no abrir un drawer dentro del propio drawer.
const showMenuButton = computed(() => Boolean(
  navigation?.isMobile.value &&
  navigation?.isSlaveVisible.value &&
  typeof navigation?.openDrawer === 'function'
))
// Un ZnScreen dentro de un shell (master-esclavo, panel embebido) no es la
// titlebar de la ventana: el shell administra la geometría WCO de sus paneles.
const { isOverlayVisible } = useWindowControlsOverlay()
const isWindowTitlebar = computed(() => !navigation && isOverlayVisible.value)
let observer = null

onMounted(() => {
  if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
    // Configuramos el observador óptimo de rendimiento
    observer = new IntersectionObserver(([entry]) => {
      // Si el centinela NO está intersectando el viewport, significa que se ocultó por scroll down
      isScrolled.value = !entry.isIntersecting
    }, {
      root: null, // Evalúa de forma inteligente el contenedor de scroll más cercano
      threshold: [1.0] // Dispara exactamente cuando entra o sale por completo el píxel
    })

    if (sentinelRef.value) {
      observer.observe(sentinelRef.value)
    }
  }
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
  }
})
</script>

<style scoped>
/*
 * Geometría pública del header. Cualquier contexto que incruste un ZnScreen
 * (master de ZnMasterSlaveLayout, drawer, shells propias) debe sobrescribir
 * estas variables —nunca `height` ni `padding` del header— para que los
 * títulos de todos los paneles compartan la misma línea base.
 */
.zn-screen {
  --zn-screen-header-height: 72px;
  --zn-screen-header-padding-inline: 24px;
  --zn-screen-header-compact-height: 60px;
  --zn-screen-header-compact-padding-inline: 16px;
  --zn-screen-content-padding: 24px;

  position: relative;
  width: 100%;
  height: 100dvh;
  min-height: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
  background-color: var(--md-background);
  color: var(--md-on-background);
}

.zn-screen__scroll-area {
  flex: 1 1 auto;
  min-height: 0;
}

/* ==========================================================================
   ESTILOS DEL CENTINELA
   ========================================================================== */
.zn-screen__sentinel {
  flex: 0 0 1px;
  width: 100%;
  height: 1px;
  margin-bottom: -1px;
  pointer-events: none;
  visibility: hidden;
}

/* ==========================================================================
   TOP APP BAR - ESTADO EN REPOSO (Mimetizado con el fondo)
   ========================================================================== */
.zn-screen__header {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  height: var(--zn-screen-header-height);
  padding: 0 var(--zn-screen-header-padding-inline);
  
  /* En reposo absoluto toma el color de fondo exacto de la app */
  background-color: var(--md-background);
  border-bottom: 1px solid transparent;
  box-shadow: 0 0 0 transparent;
  box-sizing: border-box;
  
  /* Animación fluida de interpolación MD3 */
  transition: 
    background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    height 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    padding 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Región arrastrable del sistema: el header mueve la ventana en WCO y los
   controles interactivos quedan excluidos (los slots se excluyen con :deep). */
.zn-screen__header {
  -webkit-app-region: drag;
  app-region: drag;
}

.zn-screen__header :deep(a),
.zn-screen__header :deep(button),
.zn-screen__header :deep(input),
.zn-screen__header :deep(select),
.zn-screen__header :deep(textarea),
.zn-screen__header :deep([role='button']),
.zn-screen__header :deep([role='link']),
.zn-screen__header :deep([tabindex]:not([tabindex='-1'])),
.zn-screen__header :deep(.zn-no-drag) {
  -webkit-app-region: no-drag;
  app-region: no-drag;
}

.zn-screen__branding {
  display: flex;
  align-items: center;
  gap: 16px;
}

.zn-screen__menu {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--md-on-surface);
  cursor: pointer;
}

.zn-screen__menu:hover {
  background: color-mix(in srgb, var(--md-on-surface) 8%, transparent);
}

.zn-screen__menu:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.zn-screen__menu svg {
  width: 24px;
  height: 24px;
  fill: currentColor;
}

.zn-screen__heading {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  gap: 2px;
}

.zn-screen__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  color: var(--md-primary);
}

.zn-screen__icon :deep(svg) {
  width: 24px;
  height: 24px;
  fill: currentColor;
}

.zn-screen__title {
  font-family: 'Roboto', sans-serif;
  font-size: 1.4rem; 
  font-weight: 400;
  margin: 0;
  color: var(--md-on-background);
  transition: font-size 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.zn-screen__subtitle {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-family: 'Roboto', sans-serif;
  font-size: 0.8rem;
  line-height: 1.25;
}

.zn-screen__actions {
  display: flex;
  align-items: center;
}

/* ==========================================================================
   TOP APP BAR - ESTADO SCROLLED (Elevado y contenedor MD3)
   ========================================================================== */
.zn-screen__header--scrolled {
  height: var(--zn-screen-header-compact-height); /* Se condensa */
  padding: 0 var(--zn-screen-header-compact-padding-inline); /* Se compacta */
  
  /* Pasa a usar la tonalidad 'surface' del tema actual */
  background-color: var(--md-surface); 
  
  /* Línea sutil de separación y elevación MD3 */
  border-color: var(--md-surface-variant);
  box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.06), 0px 1px 3px rgba(0, 0, 0, 0.04);
}

/* Variación tipográfica al condensarse */
.zn-screen__header--scrolled .zn-screen__title {
  font-size: 1.2rem;
  font-weight: 500;
  color: var(--md-on-surface);
}

/* ==========================================================================
   ÁREA DE CONTENIDO
   ========================================================================== */
.zn-screen__content {
  flex: 1 0 auto;
  padding: var(--zn-screen-content-padding);
  box-sizing: border-box;
}

/* ==========================================================================
   WINDOW CONTROLS OVERLAY (PWA de escritorio instalada)
   ==========================================================================
   La Top App Bar pasa a ser la titlebar de la ventana: ocupa exactamente el
   área libre que el SO deja entre los controles nativos (env(titlebar-area-*)),
   por lo que funciona igual con controles a la derecha (Windows/Linux) o a la
   izquierda (macOS). El contenido se desplaza debajo del área de título. */
.zn-screen--wco .zn-screen__header,
.zn-screen--wco .zn-screen__header--scrolled {
  position: fixed;
  top: env(titlebar-area-y, 0px);
  left: env(titlebar-area-x, 0px);
  width: env(titlebar-area-width, 100%);
  height: env(titlebar-area-height, var(--zn-screen-header-height));
  padding: 0 var(--zn-screen-header-padding-inline);
  background-color: var(--md-surface);
}

.zn-screen--wco .zn-screen__scroll-area {
  padding-top: calc(env(titlebar-area-y, 0px) + env(titlebar-area-height, 0px));
}

.zn-screen--wco .zn-screen__heading {
  gap: 0;
}

.zn-screen--wco .zn-screen__title,
.zn-screen--wco .zn-screen__header--scrolled .zn-screen__title {
  font-size: 1rem;
  line-height: 1.2;
}

.zn-screen--wco .zn-screen__subtitle {
  font-size: 0.7rem;
}

.zn-screen--wco .zn-screen__actions :deep(.zn-button) {
  height: 32px;
  min-height: 32px;
}

.zn-screen--wco .zn-screen__actions :deep(.zn-button--icon-only) {
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
}

@media (max-width: 600px) {
  .zn-screen {
    --zn-screen-header-height: 64px;
    --zn-screen-header-compact-height: 64px;
    --zn-screen-header-padding-inline: 16px;
    --zn-screen-header-compact-padding-inline: 16px;
    --zn-screen-content-padding: 16px;
  }
}
</style>
