<template>
  <div
    ref="rootEl"
    class="zn-image-viewer"
    :class="{ 'zn-image-viewer--fullscreen': isFullscreen }"
    tabindex="0"
    :aria-label="ariaLabel"
    @keydown="onKeydown"
  >
    <ZnSwiper
      v-if="images.length"
      ref="swiperRef"
      class="zn-image-viewer__swiper"
      :per-view="1"
      :arrows="arrows"
      arrow-placement="overlay"
      :indicators="indicators && images.length > 1"
      indicator-variant="lines"
      :arrow-variant="arrowVariant"
      :start-page="index"
      :aria-label="ariaLabel"
      :labels="swiperLabels"
      @change="onPageChange"
    >
      <div
        v-for="(image, imageIndex) in images"
        :key="`${image.url}-${imageIndex}`"
        class="zn-image-viewer__slide"
      >
        <div
          :ref="(el) => setStageRef(el, imageIndex)"
          class="zn-image-viewer__stage"
          :class="{
            'zn-image-viewer__stage--zoomed': imageIndex === index && zoom > minZoom,
            'zn-image-viewer__stage--dragging': imageIndex === index && dragging
          }"
          @pointerdown="onPointerDown($event, imageIndex)"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @dblclick="onDoubleClick(imageIndex)"
          @wheel.prevent="onWheel($event, imageIndex)"
        >
          <img
            class="zn-image-viewer__image"
            :src="image.url"
            :alt="image.alt"
            draggable="false"
            :style="imageIndex === index ? activeImageStyle : undefined"
            @load="onImageLoad($event, imageIndex)"
          />
        </div>
      </div>
    </ZnSwiper>

    <div v-else class="zn-image-viewer__empty" role="status">
      <ZnIcon name="image_not_supported" :size="40" class="zn-image-viewer__empty-icon" />
      <p class="zn-image-viewer__empty-text">{{ emptyText }}</p>
    </div>

    <div v-if="images.length" class="zn-image-viewer__toolbar" role="toolbar" :aria-label="labels.toolbar">
      <ZnButton
        variant="tonal"
        icon-only
        :aria-label="labels.zoomOut"
        :title="labels.zoomOut"
        :disabled="zoom <= minZoom"
        @click="zoomOut"
      >
        <ZnIcon name="zoom_out" :size="20" />
      </ZnButton>

      <span class="zn-image-viewer__zoom" aria-live="polite">{{ zoomPercent }}</span>

      <ZnButton
        variant="tonal"
        icon-only
        :aria-label="labels.zoomIn"
        :title="labels.zoomIn"
        :disabled="zoom >= maxZoom"
        @click="zoomIn"
      >
        <ZnIcon name="zoom_in" :size="20" />
      </ZnButton>

      <ZnButton
        variant="tonal"
        icon-only
        :aria-label="labels.reset"
        :title="labels.reset"
        :disabled="zoom === minZoom && !hasPan"
        @click="resetZoom"
      >
        <ZnIcon name="restart_alt" :size="20" />
      </ZnButton>

      <ZnButton
        v-if="fullscreen"
        variant="tonal"
        icon-only
        :aria-label="isFullscreen ? labels.exitFullscreen : labels.fullscreen"
        :title="isFullscreen ? labels.exitFullscreen : labels.fullscreen"
        @click="toggleFullscreen"
      >
        <ZnIcon :name="isFullscreen ? 'fullscreen_exit' : 'fullscreen'" :size="20" />
      </ZnButton>

      <ZnButton
        v-if="isFullscreen"
        variant="tonal"
        icon-only
        :aria-label="labels.close"
        :title="labels.close"
        @click="closeFullscreen"
      >
        <ZnIcon name="close" :size="20" />
      </ZnButton>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ZnButton, ZnIcon } from '@zn-apps/ui-core'
import { ZnSwiper } from '@zn-apps/ui-swiper'
import { clampPan, containSize, normalizeImages } from '../helpers/media.js'

/**
 * ZnImageViewer — visor de imágenes.
 *
 * Recibe un array (o una sola imagen) y un índice inicial, muestra las
 * imágenes en un `ZnSwiper` (flechas, indicadores y arrastre táctil) y permite
 * ampliar, desplazar la imagen, entrar en pantalla completa y cambiar de
 * imagen con el teclado. El zoom se reinicia al cambiar de imagen.
 */
const props = defineProps({
  /** Cadena, objeto `{ url, alt, name }` o array de ambos. */
  images: { type: [Array, String, Object], default: () => [] },
  /** Índice visible; también `v-model:index`. */
  index: { type: Number, default: 0 },
  minZoom: { type: Number, default: 1 },
  maxZoom: { type: Number, default: 5 },
  zoomStep: { type: Number, default: 0.5 },
  arrows: { type: Boolean, default: true },
  indicators: { type: Boolean, default: true },
  arrowVariant: { type: String, default: 'elevated' },
  /** Muestra el botón de pantalla completa (usa la Fullscreen API). */
  fullscreen: { type: Boolean, default: true },
  emptyText: { type: String, default: 'No images' },
  ariaLabel: { type: String, default: 'Image viewer' },
  labels: {
    type: Object,
    default: () => ({
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      reset: 'Reset zoom',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit fullscreen',
      close: 'Close',
      previous: 'Previous image',
      next: 'Next image',
      slide: 'Go to image',
      toolbar: 'Image controls'
    })
  }
})

const emit = defineEmits(['update:index', 'change', 'zoom', 'fullscreen'])

const images = computed(() => normalizeImages(props.images))

const rootEl = ref(null)
const swiperRef = ref(null)
const index = ref(clampIndex(props.index))
const zoom = ref(Math.max(1, props.minZoom))
const pan = ref({ x: 0, y: 0 })
const dragging = ref(false)
const nativeFullscreen = ref(false)
const fallbackFullscreen = ref(false)

const stageEls = new Map()
const naturalSizes = new Map()
let dragState = null

const isFullscreen = computed(() => nativeFullscreen.value || fallbackFullscreen.value)
const hasPan = computed(() => pan.value.x !== 0 || pan.value.y !== 0)
const zoomPercent = computed(() => `${Math.round(zoom.value * 100)}%`)
const swiperLabels = computed(() => ({
  previous: props.labels.previous,
  next: props.labels.next,
  slide: props.labels.slide
}))

const activeImageStyle = computed(() => ({
  transform: `translate3d(${pan.value.x}px, ${pan.value.y}px, 0) scale(${zoom.value})`
}))

function clampIndex(value) {
  const count = images.value.length
  if (!count) return 0
  const rounded = Math.round(Number(value) || 0)
  return Math.min(Math.max(0, rounded), count - 1)
}

function setStageRef(element, imageIndex) {
  if (element) stageEls.set(imageIndex, element)
  else stageEls.delete(imageIndex)
}

function stageBox(imageIndex) {
  const element = stageEls.get(imageIndex)
  if (!element || typeof element.getBoundingClientRect !== 'function') {
    return { width: 0, height: 0 }
  }
  const rect = element.getBoundingClientRect()
  return { width: rect.width, height: rect.height }
}

function onImageLoad(event, imageIndex) {
  naturalSizes.set(imageIndex, {
    width: event.target?.naturalWidth ?? 0,
    height: event.target?.naturalHeight ?? 0
  })
  if (imageIndex === index.value) constrainPan()
}

/** Mantiene la imagen cubriendo el escenario al ampliar o desplazar. */
function constrainPan() {
  const natural = naturalSizes.get(index.value)
  const box = stageBox(index.value)
  if (!natural || !box.width || !box.height) return

  const content = containSize({
    naturalWidth: natural.width,
    naturalHeight: natural.height,
    boxWidth: box.width,
    boxHeight: box.height
  })
  const next = clampPan({
    offsetX: pan.value.x,
    offsetY: pan.value.y,
    contentWidth: content.width,
    contentHeight: content.height,
    boxWidth: box.width,
    boxHeight: box.height,
    zoom: zoom.value
  })
  pan.value = { x: next.offsetX, y: next.offsetY }
}

function setZoom(value) {
  const next = Math.min(Math.max(Number(value) || 1, props.minZoom), props.maxZoom)
  const rounded = Math.round(next * 100) / 100
  if (rounded === zoom.value) return
  zoom.value = rounded
  constrainPan()
  emit('zoom', rounded)
}

function zoomIn() {
  setZoom(zoom.value + props.zoomStep)
}

function zoomOut() {
  setZoom(zoom.value - props.zoomStep)
}

function resetZoom() {
  zoom.value = Math.max(1, props.minZoom)
  pan.value = { x: 0, y: 0 }
  emit('zoom', zoom.value)
}

function setIndex(nextIndex) {
  const clamped = clampIndex(nextIndex)
  if (clamped === index.value) return
  index.value = clamped
  resetZoom()
  emit('update:index', clamped)
  emit('change', clamped)
}

function onPageChange(page) {
  setIndex(page)
}

function goTo(target) {
  swiperRef.value?.goTo?.(clampIndex(target))
  setIndex(target)
}

function next() {
  if (index.value < images.value.length - 1) goTo(index.value + 1)
}

function prev() {
  if (index.value > 0) goTo(index.value - 1)
}

function onDoubleClick(imageIndex) {
  if (imageIndex !== index.value) return
  resetZoom()
  if (zoom.value === Math.max(1, props.minZoom)) setZoom(Math.min(2, props.maxZoom))
}

function onWheel(event, imageIndex) {
  if (imageIndex !== index.value) return
  const delta = event.deltaY || 0
  if (!delta) return
  setZoom(zoom.value + (delta < 0 ? props.zoomStep : -props.zoomStep))
}

function onPointerDown(event, imageIndex) {
  if (imageIndex !== index.value || zoom.value <= props.minZoom) return
  const natural = naturalSizes.get(imageIndex)
  const box = stageBox(imageIndex)
  if (!natural || !box.width) return

  dragState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    originX: pan.value.x,
    originY: pan.value.y,
    box,
    natural
  }
  dragging.value = true
  event.currentTarget?.setPointerCapture?.(event.pointerId)
}

function onPointerMove(event) {
  if (!dragState || event.pointerId !== dragState.pointerId) return

  const content = containSize({
    naturalWidth: dragState.natural.width,
    naturalHeight: dragState.natural.height,
    boxWidth: dragState.box.width,
    boxHeight: dragState.box.height
  })
  const nextPan = clampPan({
    offsetX: dragState.originX + (event.clientX - dragState.startX),
    offsetY: dragState.originY + (event.clientY - dragState.startY),
    contentWidth: content.width,
    contentHeight: content.height,
    boxWidth: dragState.box.width,
    boxHeight: dragState.box.height,
    zoom: zoom.value
  })
  pan.value = { x: nextPan.offsetX, y: nextPan.offsetY }
}

function onPointerUp(event) {
  if (!dragState || (event?.pointerId != null && event.pointerId !== dragState.pointerId)) return
  dragState = null
  dragging.value = false
}

function onKeydown(event) {
  const stepKeys = ['+', '=', 'Add']
  const reduceKeys = ['-', '_', 'Subtract']

  if (stepKeys.includes(event.key)) {
    event.preventDefault()
    zoomIn()
    return
  }
  if (reduceKeys.includes(event.key)) {
    event.preventDefault()
    zoomOut()
    return
  }
  if (event.key === '0') {
    event.preventDefault()
    resetZoom()
    return
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    next()
    return
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    prev()
  }
}

function emitFullscreen(value) {
  emit('fullscreen', value)
}

async function toggleFullscreen() {
  if (!props.fullscreen) return
  const element = rootEl.value

  if (typeof document !== 'undefined' && document.fullscreenElement) {
    try {
      await document.exitFullscreen?.()
      return
    } catch {
      /* sigue con el modo de respaldo */
    }
  }

  if (element && typeof element.requestFullscreen === 'function') {
    try {
      await element.requestFullscreen()
      return
    } catch {
      /* el navegador puede rechazarlo: se usa el modo de respaldo */
    }
  }

  fallbackFullscreen.value = !fallbackFullscreen.value
  emitFullscreen(isFullscreen.value)
}

async function closeFullscreen() {
  if (typeof document !== 'undefined' && document.fullscreenElement) {
    try {
      await document.exitFullscreen?.()
      return
    } catch {
      /* se cierra el modo de respaldo */
    }
  }
  fallbackFullscreen.value = false
  emitFullscreen(false)
}

function onFullscreenChange() {
  nativeFullscreen.value = typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  emitFullscreen(isFullscreen.value)
}

watch(
  () => props.index,
  (value) => {
    const clamped = clampIndex(value)
    if (clamped === index.value) return
    swiperRef.value?.goTo?.(clamped)
    index.value = clamped
    resetZoom()
  }
)

watch(
  () => images.value.length,
  () => {
    const clamped = clampIndex(index.value)
    if (clamped !== index.value) {
      index.value = clamped
      resetZoom()
    }
  }
)

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('fullscreenchange', onFullscreenChange)
  }
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('fullscreenchange', onFullscreenChange)
  }
  stageEls.clear()
  naturalSizes.clear()
})

defineExpose({
  index,
  zoom,
  isFullscreen,
  next,
  prev,
  goTo,
  zoomIn,
  zoomOut,
  resetZoom,
  toggleFullscreen
})
</script>

<style scoped>
.zn-image-viewer {
  position: relative;
  width: 100%;
  min-width: 0;
  outline: none;
}

.zn-image-viewer:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
  border-radius: 12px;
}

.zn-image-viewer__slide {
  min-width: 0;
}

.zn-image-viewer__stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  height: clamp(240px, 60vh, 480px);
  border-radius: 12px;
  background: var(--md-surface-container-highest);
  touch-action: none;
}

.zn-image-viewer__stage--zoomed {
  cursor: grab;
}

.zn-image-viewer__stage--dragging {
  cursor: grabbing;
}

.zn-image-viewer__image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  transform-origin: center;
  transition: transform 0.18s cubic-bezier(0.2, 0, 0, 1);
  user-select: none;
  -webkit-user-drag: none;
}

.zn-image-viewer__stage--dragging .zn-image-viewer__image {
  transition: none;
}

.zn-image-viewer__toolbar {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 24px;
  background: color-mix(in srgb, var(--md-surface-container-high) 88%, transparent);
  backdrop-filter: blur(4px);
}

.zn-image-viewer__zoom {
  min-width: 44px;
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.zn-image-viewer__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 16px;
  color: var(--md-on-surface-variant);
  text-align: center;
}

.zn-image-viewer__empty-icon {
  color: var(--md-outline);
}

.zn-image-viewer__empty-text {
  margin: 0;
  font-size: 0.875rem;
}

.zn-image-viewer--fullscreen {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 16px;
  background: var(--md-surface);
}

.zn-image-viewer--fullscreen .zn-image-viewer__stage {
  height: calc(100vh - 96px);
  border-radius: 8px;
  background: var(--md-surface-container-lowest, var(--md-surface-container-low));
}

@media (prefers-reduced-motion: reduce) {
  .zn-image-viewer__image {
    transition: none;
  }
}
</style>
