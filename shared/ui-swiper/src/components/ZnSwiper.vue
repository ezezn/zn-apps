<template>
  <div
    class="zn-swiper"
    :class="[
      `zn-swiper--${indicatorVariant}`,
      `zn-swiper--arrows-${arrowPlacement}`,
      { 'zn-swiper--autoplay': autoplay }
    ]"
    :style="schemeStyle"
    @mouseenter="hovering = true"
    @mouseleave="hovering = false"
    @focusin="focusWithin = true"
    @focusout="onFocusOut"
  >
    <div class="zn-swiper__viewport">
      <div
        ref="trackEl"
        class="zn-swiper__track"
        :style="trackStyle"
        role="group"
        aria-roledescription="carousel"
        :aria-label="ariaLabel"
        tabindex="0"
        @scroll.passive="onScroll"
        @keydown.left.prevent="prev"
        @keydown.right.prevent="next"
        @keydown.home.prevent="goTo(0)"
        @keydown.end.prevent="goTo(pageCount - 1)"
      >
        <slot />
      </div>

      <ZnButton
        v-if="arrows && canPrev"
        class="zn-swiper__arrow zn-swiper__arrow--prev"
        :variant="arrowVariant"
        :scheme="arrowScheme"
        :color="arrowColor"
        icon-only
        :aria-label="labels.previous"
        @click="prev"
      >
        <ZnIcon name="chevron_left" :size="24" />
      </ZnButton>

      <ZnButton
        v-if="arrows && canNext"
        class="zn-swiper__arrow zn-swiper__arrow--next"
        :variant="arrowVariant"
        :scheme="arrowScheme"
        :color="arrowColor"
        icon-only
        :aria-label="labels.next"
        @click="next"
      >
        <ZnIcon name="chevron_right" :size="24" />
      </ZnButton>
    </div>

    <div v-if="indicators && pageCount > 1" class="zn-swiper__indicators">
      <button
        v-for="index in pageCount"
        :key="index"
        type="button"
        class="zn-swiper__indicator"
        :class="{ 'zn-swiper__indicator--active': page === index - 1 }"
        :aria-label="`${labels.slide} ${index}`"
        :aria-current="page === index - 1 ? 'true' : undefined"
        @click="goTo(index - 1)"
      >
        <span class="zn-swiper__indicator-bar" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ZnButton, ZnIcon, isSchemeVariant, useSchemeStyle } from '@zn-apps/ui-core'

/**
 * ZnSwiper — mostrador de contenido (carousel) MD3.
 *
 * Los hijos directos del slot por defecto son las slides: cada uno ocupa una
 * unidad de ancho y el contenedor se desplaza con scroll nativo + snap, de modo
 * que el arrastre táctil funciona sin JavaScript extra.
 *
 * Props:
 *  - perView: cuántas slides se ven a la vez (1 = una por slide, >1 = carrusel)
 *  - gap: separación en px entre slides
 *  - arrows: muestra/oculta los botones laterales (se ocultan en los extremos)
 *  - arrowPlacement: 'outside' (por defecto: reservan margen a los costados
 *    para no tapar las slides) u 'overlay' (flotan sobre el contenido)
 *  - arrowVariant / arrowScheme / arrowColor: variantes MD3 de los botones
 *  - indicators: muestra/oculta el indicador inferior
 *  - indicatorVariant: 'dots' | 'lines'
 *  - autoplay / interval: avance automático cada `interval` ms; se pausa con
 *    hover, foco dentro del componente o pestaña oculta
 *  - startPage: página inicial (0-based)
 *  - labels: textos accesibles ({ previous, next, slide })
 *  - scheme / color: esquema MD3 local para los tokens --md-* heredados
 */
const props = defineProps({
  perView: {
    type: Number,
    default: 1,
    validator: (value) => Number.isFinite(value) && value >= 1
  },
  gap: {
    type: Number,
    default: 16
  },
  arrows: {
    type: Boolean,
    default: true
  },
  arrowPlacement: {
    type: String,
    default: 'outside',
    validator: (value) => ['overlay', 'outside'].includes(value)
  },
  arrowVariant: {
    type: String,
    default: 'elevated',
    validator: (value) => ['filled', 'tonal', 'elevated', 'outlined', 'text'].includes(value)
  },
  arrowScheme: { type: String, default: 'default', validator: isSchemeVariant },
  arrowColor: { type: String, default: '' },
  indicators: {
    type: Boolean,
    default: true
  },
  indicatorVariant: {
    type: String,
    default: 'dots',
    validator: (value) => ['dots', 'lines'].includes(value)
  },
  autoplay: {
    type: Boolean,
    default: false
  },
  interval: {
    type: Number,
    default: 5000
  },
  startPage: {
    type: Number,
    default: 0
  },
  ariaLabel: {
    type: String,
    default: 'Carousel'
  },
  labels: {
    type: Object,
    default: () => ({
      previous: 'Previous slide',
      next: 'Next slide',
      slide: 'Go to slide'
    })
  },
  scheme: { type: String, default: 'default', validator: isSchemeVariant },
  color: { type: String, default: '' }
})

const emit = defineEmits(['change'])

const schemeStyle = useSchemeStyle(() => ({ scheme: props.scheme, color: props.color }))

const perViewCount = computed(() => Math.max(1, Math.floor(props.perView)))

const trackStyle = computed(() => ({
  '--zn-swiper-gap': `${props.gap}px`,
  '--zn-swiper-slide-width': `calc((100% - ${props.gap * (perViewCount.value - 1)}px) / ${perViewCount.value})`
}))

const trackEl = ref(null)
const slideCount = ref(0)
const page = ref(0)
const hovering = ref(false)
const focusWithin = ref(false)
const documentHidden = ref(false)

const pageCount = computed(() => Math.max(1, Math.ceil(slideCount.value / perViewCount.value)))
const canPrev = computed(() => page.value > 0)
const canNext = computed(() => page.value < pageCount.value - 1)

function clampPage(value) {
  const max = Math.max(0, pageCount.value - 1)
  return Math.min(Math.max(0, Math.round(value)), max)
}

function setPage(nextPage) {
  const clamped = clampPage(nextPage)
  if (clamped === page.value) return
  page.value = clamped
  emit('change', clamped)
}

/** Relee cuántos hijos directos tiene el track y ajusta la página actual. */
function refresh() {
  const el = trackEl.value
  if (!el) return
  slideCount.value = el.children.length
  setPage(clampPage(page.value))
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Página cuyo primer slide está más cerca del borde izquierdo desplazado. */
function syncPageFromScroll() {
  const el = trackEl.value
  if (!el || el.children.length === 0) return
  let nearest = 0
  let nearestDistance = Infinity
  for (let index = 0; index < el.children.length; index += 1) {
    const distance = Math.abs(el.children[index].offsetLeft - el.scrollLeft)
    if (distance < nearestDistance) {
      nearestDistance = distance
      nearest = index
    }
  }
  setPage(Math.floor(nearest / perViewCount.value))
}

let scrollFrame = 0
function onScroll() {
  if (scrollFrame) return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0
    syncPageFromScroll()
  })
}

function goTo(targetPage) {
  const el = trackEl.value
  const index = clampPage(targetPage)
  if (el) {
    const slide = el.children[index * perViewCount.value]
    if (slide) {
      const left = slide.offsetLeft
      if (typeof el.scrollTo === 'function') {
        el.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      } else {
        el.scrollLeft = left
      }
    }
  }
  setPage(index)
}

function next() {
  if (canNext.value) goTo(page.value + 1)
}

function prev() {
  if (canPrev.value) goTo(page.value - 1)
}

function onFocusOut(event) {
  if (!event.currentTarget?.contains(event.relatedTarget)) focusWithin.value = false
}

// ---------------------------------------------------------------- autoplay --
const canAutoplay = computed(
  () =>
    props.autoplay &&
    pageCount.value > 1 &&
    !hovering.value &&
    !focusWithin.value &&
    !documentHidden.value
)

let autoplayTimer = null

function stopAutoplay() {
  if (autoplayTimer === null) return
  clearInterval(autoplayTimer)
  autoplayTimer = null
}

function startAutoplay() {
  stopAutoplay()
  if (!canAutoplay.value) return
  autoplayTimer = setInterval(() => {
    if (canNext.value) next()
    else goTo(0)
  }, Math.max(1000, props.interval))
}

watch(canAutoplay, (enabled) => {
  if (enabled) startAutoplay()
  else stopAutoplay()
})

watch(
  () => props.interval,
  () => startAutoplay()
)

watch(perViewCount, () => {
  refresh()
  goTo(page.value)
})

watch(
  () => props.startPage,
  (value) => goTo(value)
)

// ------------------------------------------------------------- lifecycle --
function onVisibilityChange() {
  documentHidden.value = typeof document !== 'undefined' && document.hidden
}

let mutationObserver = null
let resizeObserver = null

onMounted(() => {
  refresh()
  if (props.startPage > 0) goTo(props.startPage)

  if (typeof MutationObserver !== 'undefined' && trackEl.value) {
    mutationObserver = new MutationObserver(() => refresh())
    mutationObserver.observe(trackEl.value, { childList: true })
  }

  if (typeof ResizeObserver !== 'undefined' && trackEl.value) {
    resizeObserver = new ResizeObserver(() => syncPageFromScroll())
    resizeObserver.observe(trackEl.value)
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange)
  }

  startAutoplay()
})

onBeforeUnmount(() => {
  stopAutoplay()
  mutationObserver?.disconnect()
  resizeObserver?.disconnect()
  mutationObserver = null
  resizeObserver = null
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
  if (scrollFrame) cancelAnimationFrame(scrollFrame)
})

defineExpose({ next, prev, goTo, page, pageCount, slideCount })
</script>

<style scoped>
.zn-swiper {
  /* Tamaño del botón de flecha: define el margen lateral en modo `outside`. */
  --zn-swiper-arrow-size: 40px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  min-width: 0;
}

.zn-swiper__viewport {
  position: relative;
  min-width: 0;
}

/* Reserva el ancho de la flecha a cada lado del viewport para que el track
   (y por lo tanto las cards) no quede debajo de los botones. */
.zn-swiper--arrows-outside .zn-swiper__viewport {
  padding-inline: calc(var(--zn-swiper-arrow-size, 40px) + 4px);
}

/* El track es el contenedor de scroll: los hijos directos del slot son las
   slides. `position: relative` hace que `offsetLeft` sea relativo al track. */
.zn-swiper__track {
  position: relative;
  display: flex;
  align-items: stretch;
  gap: var(--zn-swiper-gap, 16px);
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding-block: 4px;
  outline: none;
  min-width: 0;
}

.zn-swiper__track::-webkit-scrollbar {
  display: none;
}

.zn-swiper__track:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
  border-radius: 12px;
}

.zn-swiper__track > :deep(*) {
  flex: 0 0 var(--zn-swiper-slide-width, 100%);
  min-width: 0;
  scroll-snap-align: start;
  scroll-snap-stop: always;
}

.zn-swiper__arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
}

.zn-swiper__arrow--prev {
  left: 8px;
}

.zn-swiper__arrow--next {
  right: 8px;
}

.zn-swiper--arrows-outside .zn-swiper__arrow--prev {
  left: 0;
}

.zn-swiper--arrows-outside .zn-swiper__arrow--next {
  right: 0;
}

.zn-swiper__indicators {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 24px;
}

/* Área táctil de 24px con el indicador dibujado en el centro. */
.zn-swiper__indicator {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}

.zn-swiper__indicator:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.zn-swiper__indicator-bar {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: color-mix(in srgb, var(--md-on-surface-variant) 38%, transparent);
  transition:
    width 0.2s cubic-bezier(0.2, 0, 0, 1),
    background-color 0.2s cubic-bezier(0.2, 0, 0, 1),
    border-radius 0.2s cubic-bezier(0.2, 0, 0, 1);
}

.zn-swiper__indicator:hover .zn-swiper__indicator-bar {
  background-color: color-mix(in srgb, var(--md-on-surface-variant) 64%, transparent);
}

.zn-swiper__indicator--active .zn-swiper__indicator-bar {
  width: 20px;
  border-radius: 4px;
  background-color: var(--md-primary);
}

/* Variante de líneas: todas del mismo tamaño, sólo cambia el color. */
.zn-swiper--lines .zn-swiper__indicator-bar {
  width: 24px;
  height: 4px;
  border-radius: 2px;
  background-color: color-mix(in srgb, var(--md-outline) 48%, transparent);
}

.zn-swiper--lines .zn-swiper__indicator--active .zn-swiper__indicator-bar {
  width: 24px;
  border-radius: 2px;
  background-color: var(--md-primary);
}

@media (prefers-reduced-motion: reduce) {
  .zn-swiper__indicator-bar {
    transition: none;
  }
}
</style>
