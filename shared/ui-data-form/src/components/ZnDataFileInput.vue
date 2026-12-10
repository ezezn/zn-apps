<template>
  <ZnFileInput
    class="zn-data-file-input"
    :model-value="modelValue"
    :label="label"
    :hint="hint"
    :error="error"
    :accept="accept"
    :multiple="multiple"
    :layout="layout"
    :preview="preview"
    :downloadable="downloadable"
    :auto-base64="autoBase64"
    :empty-label="placeholder"
    :disabled="disabled || readonly"
    :remove-label="removeLabel"
    :add-label="addLabel"
    :save-label="saveLabel"
    :cancel-label="cancelLabel"
    @update:model-value="onInput"
  />
</template>

<script setup>
import { ZnFileInput } from '@zn-apps/ui-file'

/**
 * ZnDataFileInput — campo de archivo de `ui-data-form`.
 *
 * Envoltorio de `@zn-apps/ui-file` para el tipo `file` del esquema: acepta un
 * archivo (`multiple: false`) o varios, con las variantes de `layout` (`list` |
 * `grid`), `preview`, `downloadable` y `autoBase64` (las imágenes se guardan
 * como data URL para poder persistirlas).
 */
defineProps({
  modelValue: {
    type: [Object, Array, String],
    default: null
  },
  label: { type: String, default: '' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  /** Filtro del diálogo del sistema y del drag & drop (`image/*,.pdf`). */
  accept: { type: String, default: '' },
  /** Varios archivos; el valor pasa a ser un array. */
  multiple: { type: Boolean, default: false },
  /** `list` (filas) o `grid` (tarjetas con preview). */
  layout: {
    type: String,
    default: 'list',
    validator: (value) => ['list', 'grid'].includes(value)
  },
  preview: { type: Boolean, default: true },
  /** Descarga una copia del archivo donde el usuario elija. */
  downloadable: { type: Boolean, default: false },
  /** Convierte las imágenes a base64 en `url` al agregarlas. */
  autoBase64: { type: Boolean, default: true },
  addLabel: { type: String, default: '' },
  removeLabel: { type: String, default: 'Quitar archivo' },
  saveLabel: { type: String, default: 'Guardar' },
  cancelLabel: { type: String, default: 'Cancelar' }
})

const emit = defineEmits(['update:modelValue', 'change'])

function onInput(value) {
  emit('update:modelValue', value)
  emit('change', value)
}
</script>
