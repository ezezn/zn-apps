<template>
  <div class="zn-image-cropper" :class="`zn-image-cropper--${currentShape}`">
    <div
      ref="frameEl"
      class="zn-image-cropper__frame"
      :style="{ aspectRatio: String(aspect) }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @wheel.prevent="onWheel"
    >
      <img
        ref="imageEl"
        class="zn-image-cropper__image"
        :src="src"
        :alt="alt"
        draggable="false"
        :style="imageStyle"
        @load="onLoad"
      />
      <span class="zn-image-cropper__mask" aria-hidden="true" />
      <span class="zn-image-cropper__grid" aria-hidden="true" />
    </div>

    <div class="zn-image-cropper__controls">
      <div class="zn-image-cropper__zoom" role="group" :aria-label="labels.zoom">
        <ZnButton
          variant="text"
          icon-only
          :aria-label="labels.zoomOut"
          :title="labels.zoomOut"
          :disabled="zoom <= minZoom"
          @click="zoomOut"
        >
          <ZnIcon name="zoom_out" :size="20" />
        </ZnButton>

        <input
          class="zn-image-cropper__range"
          type="range"
          :min="minZoom"
          :max="maxZoom"
          step="0.01"
          :value="zoom"
          :aria-label="labels.zoom"
          @input="setZoom(Number($event.target.value))"
        />

        <ZnButton
          variant="text"
          icon-only
          :aria-label="labels.zoomIn"
          :title="labels.zoomIn"
          :disabled="zoom >= maxZoom"
          @click="zoomIn"
        >
          <ZnIcon name="zoom_in" :size="20" />
        </ZnButton>

        <ZnButton variant="text" icon-only :aria-label="labels.reset" :title="labels.reset" @click="reset">
          <ZnIcon name="restart_alt" :size="20" />
        </ZnButton>
      </div>

      <div
        v-if="shapeOptions.length > 1"
        class="zn-image-cropper__shapes"
        role="group"
        :aria-label="labels.shape"
      >
        <button
          v-for="option in shapeOptions"
          :key="option"
          type="button"
          class="zn-image-cropper__shape"
          :class="{ 'zn-image-cropper__shape--selected': option === currentShape }"
          :aria-pressed="option === currentShape ? 'true' : 'false'"
          @click="selectShape(option)"
        >
          <ZnIcon :name="SHAPE_ICONS[option]" :size="16" />
          <span>{{ labels[option] }}</span>
        </button>
      </div>
    </div>

    <div v-if="showActions" class="zn-image-cropper__actions">
      <ZnButton variant="text" @click="$emit('cancel')">{{ labels.cancel }}</ZnButton>
      <ZnButton variant="filled" @click="save">
        <template #icon>
          <ZnIcon name="crop" :size="18" />
        </template>
        {{ labels.crop }}
      </ZnButton>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ZnButton, ZnIcon } from '@zn-apps/ui-core'
import {
  CropShapes,
  clampCropOffsets,
  coverScale,
  createCropPlan,
  exportCroppedImage
} from '../helpers/media.js'

/**
 * ZnImageCropper — recorte de imágenes.
 *
 * La imagen cubre siempre el marco (aspecto configurable): el usuario la
 * desplaza arrastrando, la escala con los botones, la rueda o el rango, y elige
 * la forma del recorte (`rect`, `rounded`, `circle`). `crop()`/`save()` dibujan
 * el resultado en un canvas y emiten `{ dataUrl, blob, width, height, shape }`.
 */
const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
  /** Relación de aspecto del marco de recorte (`1` = cuadrado). */
  aspect: { type: Number, default: 1 },
  /** Forma inicial; también `v-model:shape`. */
  shape: {
    type: String,
    default: CropShapes.RECT,
    validator: (value) => Object.values(CropShapes).includes(value)
  },
  /** Formas ofrecidas al usuario; con una sola no se muestra el selector. */
  shapes: {
    type: Array,
    default: () => [CropShapes.RECT, CropShapes.ROUNDED, CropShapes.CIRCLE]
  },
  minZoom: { type: Number, default: 1 },
  maxZoom: { type: Number, default: 5 },
  zoomStep: { type: Number, default: 0.2 },
  /** Ancho del canvas de salida; el alto se deriva del aspecto. */
  outputWidth: { type: Number, default: 512 },
  mimeType: { type: String, default: 'image/png' },
  quality: { type: Number, default: 0.92 },
  showActions: { type: Boolean, default: true },
  labels: {
    type: Object,
    default: () => ({
      zoom: 'Zoom',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      reset: 'Reset',
      shape: 'Crop shape',
      rect: 'Rectangle',
      rounded: 'Rounded',
      circle: 'Circle',
      crop: 'Crop',
      cancel: 'Cancel'
    })
  }
})

const emit = defineEmits(['update:shape', 'crop', 'save', 'cancel'])

const SHAPE_ICONS = {
  [CropShapes.RECT]: 'crop_square',
  [CropShapes.ROUNDED]: 'rounded_corner',
  [CropShapes.CIRCLE]: 'circle'
}

const frameEl = ref(null)
const imageEl = ref(null)
const natural = ref({ width: 0, height: 0 })
const frame = ref({ width: 0, height: 0 })
const zoom = ref(Math.max(1, props.minZoom))
const offset = ref({ x: 0, y: 0 })
const currentShape = ref(props.shape)
const dragging = ref(false)
let dragState = null
let resizeObserver = null

const shapeOptions = computed(() =>
  props.shapes.filter((shape) => Object.values(CropShapes).includes(shape))
)

const baseScale = computed(() =>
  coverScale({
    naturalWidth: natural.value.width,
    naturalHeight: natural.value.height,
    frameWidth: frame.value.width,
    frameHeight: frame.value.height
  })
)

const scale = computed(() => baseScale.value * zoom.value)

const imageStyle = computed(() => ({
  width: `${natural.value.width}px`,
  height: `${natural.value.height}px`,
  // Redondeo para que el transform no arrastre errores de coma flotante.
  transform: `translate(${offset.value.x}px, ${offset.value.y}px) scale(${Number(
    scale.value.toFixed(4)
  )})`
}))

const canCrop = computed(() => natural.value.width > 0 && frame.value.width > 0)

function clampOffsets() {
  if (!canCrop.value) return
  const next = clampCropOffsets({
    offsetX: offset.value.x,
    offsetY: offset.value.y,
    imageWidth: natural.value.width,
    imageHeight: natural.value.height,
    scale: scale.value,
    frameWidth: frame.value.width,
    frameHeight: frame.value.height
  })
  offset.value = { x: next.offsetX, y: next.offsetY }
}

function center() {
  if (!canCrop.value) return
  offset.value = {
    x: (frame.value.width - natural.value.width * scale.value) / 2,
    y: (frame.value.height - natural.value.height * scale.value) / 2
  }
  clampOffsets()
}

function measure() {
  const element = frameEl.value
  if (!element || typeof element.getBoundingClientRect !== 'function') return
  const rect = element.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const changed = rect.width !== frame.value.width || rect.height !== frame.value.height
  frame.value = { width: rect.width, height: rect.height }
  if (changed) center()
}

function onLoad(event) {
  natural.value = {
    width: event.target?.naturalWidth ?? 0,
    height: event.target?.naturalHeight ?? 0
  }
  zoom.value = Math.max(1, props.minZoom)
  nextTick(() => {
    measure()
    center()
  })
}

function setZoom(value) {
  const next = Math.min(Math.max(Number(value) || 1, props.minZoom), props.maxZoom)
  const rounded = Math.round(next * 100) / 100
  if (rounded === zoom.value) return

  const previousScale = scale.value
  const nextScale = baseScale.value * rounded
  zoom.value = rounded

  if (previousScale > 0) {
    // Escala alrededor del centro del marco para no perder el encuadre.
    const cx = frame.value.width / 2
    const cy = frame.value.height / 2
    const ratio = nextScale / previousScale
    offset.value = {
      x: cx - (cx - offset.value.x) * ratio,
      y: cy - (cy - offset.value.y) * ratio
    }
  }
  clampOffsets()
}

function zoomIn() {
  setZoom(zoom.value + props.zoomStep)
}

function zoomOut() {
  setZoom(zoom.value - props.zoomStep)
}

function reset() {
  zoom.value = Math.max(1, props.minZoom)
  center()
}

function selectShape(shape) {
  if (shape === currentShape.value) return
  currentShape.value = shape
  emit('update:shape', shape)
}

function onPointerDown(event) {
  if (!canCrop.value) return
  dragState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    originX: offset.value.x,
    originY: offset.value.y
  }
  dragging.value = true
  event.currentTarget?.setPointerCapture?.(event.pointerId)
}

function onPointerMove(event) {
  if (!dragState || event.pointerId !== dragState.pointerId) return
  const next = clampCropOffsets({
    offsetX: dragState.originX + (event.clientX - dragState.startX),
    offsetY: dragState.originY + (event.clientY - dragState.startY),
    imageWidth: natural.value.width,
    imageHeight: natural.value.height,
    scale: scale.value,
    frameWidth: frame.value.width,
    frameHeight: frame.value.height
  })
  offset.value = { x: next.offsetX, y: next.offsetY }
}

function onPointerUp(event) {
  if (!dragState || (event?.pointerId != null && event.pointerId !== dragState.pointerId)) return
  dragState = null
  dragging.value = false
}

function onWheel(event) {
  const delta = event.deltaY || 0
  if (!delta) return
  setZoom(zoom.value + (delta < 0 ? props.zoomStep : -props.zoomStep))
}

async function crop() {
  if (!canCrop.value) return null

  const plan = createCropPlan({
    naturalWidth: natural.value.width,
    naturalHeight: natural.value.height,
    frameWidth: frame.value.width,
    frameHeight: frame.value.height,
    zoom: zoom.value,
    offsetX: offset.value.x,
    offsetY: offset.value.y,
    outputWidth: props.outputWidth
  })

  const result = await exportCroppedImage({
    image: imageEl.value,
    plan,
    shape: currentShape.value,
    mimeType: props.mimeType,
    quality: props.quality
  })
  if (!result) return null

  emit('crop', result)
  return result
}

async function save() {
  const result = await crop()
  if (result) emit('save', result)
}

watch(
  () => props.shape,
  (value) => {
    currentShape.value = value
  }
)

watch(
  () => props.src,
  () => {
    natural.value = { width: 0, height: 0 }
    offset.value = { x: 0, y: 0 }
  }
)

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && frameEl.value) {
    resizeObserver = new ResizeObserver(() => measure())
    resizeObserver.observe(frameEl.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})

defineExpose({
  zoom,
  crop,
  save,
  reset,
  zoomIn,
  zoomOut,
  selectShape,
  dragging
})
</script>

<style scoped>
.zn-image-cropper {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  min-width: 0;
}

.zn-image-cropper__frame {
  position: relative;
  overflow: hidden;
  width: 100%;
  max-height: 60vh;
  border-radius: 8px;
  background: var(--md-surface-container-highest);
  cursor: grab;
  touch-action: none;
}

.zn-image-cropper__frame:active {
  cursor: grabbing;
}

.zn-image-cropper__image {
  position: absolute;
  top: 0;
  left: 0;
  max-width: none;
  transform-origin: 0 0;
  user-select: none;
  -webkit-user-drag: none;
}

/* El marco recorta la sombra externa: sólo queda iluminada la zona de recorte. */
.zn-image-cropper__mask {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border: 2px solid var(--md-primary);
  box-shadow: 0 0 0 9999px color-mix(in srgb, #000 52%, transparent);
}

.zn-image-cropper__grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, transparent calc(33.33% - 0.5px), color-mix(in srgb, #fff 45%, transparent) calc(33.33% - 0.5px), color-mix(in srgb, #fff 45%, transparent) calc(33.33% + 0.5px), transparent calc(33.33% + 0.5px)),
    linear-gradient(to right, transparent calc(66.66% - 0.5px), color-mix(in srgb, #fff 45%, transparent) calc(66.66% - 0.5px), color-mix(in srgb, #fff 45%, transparent) calc(66.66% + 0.5px), transparent calc(66.66% + 0.5px)),
    linear-gradient(to bottom, transparent calc(33.33% - 0.5px), color-mix(in srgb, #fff 45%, transparent) calc(33.33% - 0.5px), color-mix(in srgb, #fff 45%, transparent) calc(33.33% + 0.5px), transparent calc(33.33% + 0.5px)),
    linear-gradient(to bottom, transparent calc(66.66% - 0.5px), color-mix(in srgb, #fff 45%, transparent) calc(66.66% - 0.5px), color-mix(in srgb, #fff 45%, transparent) calc(66.66% + 0.5px), transparent calc(66.66% + 0.5px));
}

.zn-image-cropper--rounded .zn-image-cropper__mask {
  border-radius: 12%;
}

.zn-image-cropper--circle .zn-image-cropper__mask {
  border-radius: 50%;
}

.zn-image-cropper--rounded .zn-image-cropper__grid {
  border-radius: 12%;
  overflow: hidden;
}

.zn-image-cropper--circle .zn-image-cropper__grid {
  border-radius: 50%;
  overflow: hidden;
}

.zn-image-cropper__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.zn-image-cropper__zoom {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 200px;
}

.zn-image-cropper__range {
  flex: 1 1 120px;
  min-width: 80px;
  accent-color: var(--md-primary);
}

.zn-image-cropper__shapes {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.zn-image-cropper__shape {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid var(--md-outline);
  border-radius: 20px;
  background: transparent;
  color: var(--md-on-surface-variant);
  font: inherit;
  font-size: 0.8125rem;
  cursor: pointer;
  transition: background-color 0.15s cubic-bezier(0.2, 0, 0, 1);
}

.zn-image-cropper__shape:hover {
  background: color-mix(in srgb, var(--md-on-surface) 8%, transparent);
}

.zn-image-cropper__shape:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.zn-image-cropper__shape--selected {
  border-color: transparent;
  background: var(--md-secondary-container);
  color: var(--md-on-secondary-container);
}

.zn-image-cropper__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
