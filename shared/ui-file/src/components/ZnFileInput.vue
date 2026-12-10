<template>
  <div
    class="zn-file-input"
    :class="[
      `zn-file-input--${layout}`,
      {
        'zn-file-input--dragging': dragging,
        'zn-file-input--disabled': disabled,
        'zn-file-input--error': Boolean(error)
      }
    ]"
    @dragenter.prevent="onDragEnter"
    @dragover.prevent
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
  >
    <span v-if="label" class="zn-file-input__label">{{ label }}</span>

    <div class="zn-file-input__dropzone">
      <input
        ref="inputRef"
        class="zn-file-input__native"
        type="file"
        :accept="accept || undefined"
        :multiple="multiple"
        :disabled="disabled"
        @change="onPick"
      />

      <button
        v-if="files.length === 0"
        type="button"
        class="zn-file-input__empty"
        :disabled="disabled"
        @click="openPicker"
      >
        <ZnIcon name="cloud_upload" :size="32" />
        <span class="zn-file-input__empty-title">{{ emptyLabel }}</span>
        <span class="zn-file-input__empty-hint">{{ dropLabel }}</span>
      </button>

      <ZnFileList
        v-else
        :files="files"
        :layout="layout"
        :preview="preview"
        :removable="!disabled"
        :remove-label="removeLabel"
        :downloadable="downloadable"
        :download-label="downloadLabel"
        @click="$emit('select', $event)"
        @remove="removeAt"
        @download="(file, index) => $emit('download', file, index)"
      />

      <div class="zn-file-input__toolbar">
        <ZnButton variant="tonal" :disabled="disabled" @click="openPicker">
          <template #icon>
            <ZnIcon name="add" :size="18" />
          </template>
          {{ addLabel }}
        </ZnButton>
      </div>
    </div>

    <div v-if="showActions" class="zn-file-input__actions">
      <ZnButton variant="text" :disabled="disabled" @click="cancel">
        {{ cancelLabel }}
      </ZnButton>
      <ZnButton variant="filled" :disabled="disabled || !dirty" @click="save">
        {{ saveLabel }}
      </ZnButton>
    </div>

    <p v-if="hint" class="zn-file-input__hint">{{ hint }}</p>
    <p v-if="error" class="zn-file-input__error" role="alert">{{ error }}</p>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ZnButton, ZnIcon } from '@zn-apps/ui-core'
import ZnFileList from './ZnFileList.vue'
import {
  createObjectUrl,
  fileToDataUrl,
  matchesAccept,
  mimeFromName,
  normalizeFiles
} from '../helpers/files.js'

/**
 * ZnFileInput — selector de archivos (input de archivos con vista de lista o
 * grilla).
 *
 * El valor es un objeto `{ url, mimeType, name, size? }` o un array de ellos
 * según `multiple`. Emite `update:modelValue`/`change` en cada alta o baja, o
 * sólo al confirmar cuando `showActions` está activo (con Guardar/Cancelar).
 *
 * Los archivos se pueden elegir con el diálogo del sistema, por drag & drop
 * sobre el componente, y `accept` filtra ambas vías. Con `autoBase64`, las
 * imágenes se guardan como data URL en `url` (útil para persistirlas).
 */
const props = defineProps({
  /** Objeto de archivo o array de archivos (según `multiple`). */
  modelValue: { type: [Object, Array], default: null },
  /** Permite varios archivos; el valor pasa a ser un array. */
  multiple: { type: Boolean, default: false },
  /** `list` (filas) o `grid` (tarjetas con preview). */
  layout: {
    type: String,
    default: 'list',
    validator: (value) => ['list', 'grid'].includes(value)
  },
  /** Filtro del diálogo del sistema y del drag & drop (`image/*,.pdf`). */
  accept: { type: String, default: '' },
  /** Miniaturas para imágenes. */
  preview: { type: Boolean, default: true },
  /** Convierte las imágenes a base64 en `url` al agregarlas. */
  autoBase64: { type: Boolean, default: false },
  /** Muestra Guardar/Cancelar y confirma el cambio sólo al guardar. */
  showActions: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  label: { type: String, default: '' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  addLabel: { type: String, default: '' },
  emptyLabel: { type: String, default: '' },
  dropLabel: { type: String, default: '' },
  removeLabel: { type: String, default: 'Quitar archivo' },
  /** Muestra la descarga de una copia de cada archivo. */
  downloadable: { type: Boolean, default: false },
  downloadLabel: { type: String, default: 'Descargar archivo' },
  saveLabel: { type: String, default: 'Guardar' },
  cancelLabel: { type: String, default: 'Cancelar' }
})

const emit = defineEmits([
  'update:modelValue',
  'change',
  'add',
  'remove',
  'select',
  'download',
  'save',
  'cancel',
  'reject'
])

const inputRef = ref(null)
const internal = ref(normalizeFiles(props.modelValue))
const dirty = ref(false)
const dragging = ref(false)
let dragDepth = 0

const files = computed(() => internal.value)

const addLabel = computed(() => props.addLabel || (props.multiple ? 'Agregar archivos' : 'Agregar archivo'))
const emptyLabel = computed(
  () => props.emptyLabel || (props.multiple ? 'Arrastra los archivos aquí' : 'Arrastra el archivo aquí')
)
const dropLabel = computed(() => props.dropLabel || 'o elige desde el dispositivo')

watch(
  () => props.modelValue,
  (value) => {
    internal.value = normalizeFiles(value)
    dirty.value = false
  },
  { deep: true }
)

/** Valor del modelo según el modo: objeto único o array. */
function currentValue() {
  return props.multiple ? internal.value.slice() : internal.value[0] || null
}

function commit() {
  const value = currentValue()
  emit('update:modelValue', value)
  emit('change', value)
  return value
}

/** Convierte un `File` del sistema al objeto lógico del componente. */
async function toFileObject(file) {
  const mimeType = file.type || mimeFromName(file.name) || 'application/octet-stream'
  let url = createObjectUrl(file)
  if (props.autoBase64 && mimeType.startsWith('image/')) {
    try {
      url = await fileToDataUrl(file)
    } catch {
      // Sin FileReader se conserva la URL de objeto de la sesión.
    }
  }
  return { url, mimeType, name: file.name, size: file.size }
}

async function addFiles(list) {
  if (props.disabled) return
  const picked = Array.from(list || [])
  if (picked.length === 0) return

  const accepted = picked.filter((file) => matchesAccept(file, props.accept))
  const rejected = picked.filter((file) => !matchesAccept(file, props.accept))
  if (rejected.length > 0) emit('reject', rejected)
  if (accepted.length === 0) return

  const result = props.multiple ? internal.value.slice() : []
  for (const file of accepted) {
    const object = await toFileObject(file)
    if (props.multiple) result.push(object)
    else {
      result.length = 0
      result.push(object)
    }
  }

  internal.value = props.multiple ? result : result.slice(-1)
  dirty.value = true
  emit('add', internal.value.slice())
  if (!props.showActions) commit()
}

function removeAt(file, index) {
  internal.value = internal.value.filter((_item, position) => position !== index)
  dirty.value = true
  emit('remove', file)
  if (!props.showActions) commit()
}

function save() {
  const value = commit()
  dirty.value = false
  emit('save', value)
}

function cancel() {
  internal.value = normalizeFiles(props.modelValue)
  dirty.value = false
  emit('cancel')
}

function openPicker() {
  if (props.disabled) return
  inputRef.value?.click()
}

async function onPick(event) {
  await addFiles(event.target.files)
  event.target.value = ''
}

/* ---- Drag & drop --------------------------------------------------------- */
function onDragEnter() {
  if (props.disabled) return
  dragDepth += 1
  dragging.value = true
}

function onDragLeave() {
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) dragging.value = false
}

async function onDrop(event) {
  dragDepth = 0
  dragging.value = false
  if (props.disabled) return
  await addFiles(event.dataTransfer?.files)
}
</script>

<style scoped>
.zn-file-input {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  min-width: 0;
  font-family: 'Roboto', sans-serif;
}

.zn-file-input__label {
  color: var(--md-on-surface);
  font-size: 0.875rem;
  font-weight: 500;
}

.zn-file-input__dropzone {
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 12px;
  background: var(--md-surface-container-low, var(--md-surface));
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.zn-file-input--dragging .zn-file-input__dropzone {
  border-color: var(--md-primary);
  background: color-mix(in srgb, var(--md-primary) 8%, var(--md-surface-container-low, var(--md-surface)));
}

.zn-file-input--error .zn-file-input__dropzone {
  border-color: var(--md-error);
}

.zn-file-input--disabled .zn-file-input__dropzone {
  opacity: 0.6;
}

.zn-file-input__native {
  display: none;
}

.zn-file-input__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 24px 16px;
  border: 1px dashed var(--md-outline-variant, var(--md-outline));
  border-radius: 8px;
  background: transparent;
  color: var(--md-on-surface-variant);
  font-family: inherit;
  cursor: pointer;
}

.zn-file-input__empty:hover:not(:disabled) {
  background: color-mix(in srgb, var(--md-on-surface) 6%, transparent);
}

.zn-file-input__empty:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: -2px;
}

.zn-file-input__empty-title {
  color: var(--md-on-surface);
  font-size: 0.9375rem;
}

.zn-file-input__empty-hint {
  font-size: 0.8125rem;
}

.zn-file-input__toolbar {
  display: flex;
  justify-content: flex-end;
}

.zn-file-input__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.zn-file-input__hint {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
}

.zn-file-input__error {
  margin: 0;
  color: var(--md-error);
  font-size: 0.8125rem;
}
</style>
