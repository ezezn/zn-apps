<template>
  <div v-if="files.length" class="zn-file-list" :class="`zn-file-list--${layout}`">
    <ZnList v-if="layout === 'list'" condensed divided>
      <ZnListItem
        v-for="(file, index) in files"
        :key="`${file.name}-${index}`"
        :label="file.name"
        :supporting-text="fileMeta(file)"
        clickable
        @click="$emit('click', file)"
      >
        <template #leading>
          <img
            v-if="hasPreview(file)"
            class="zn-file-list__thumb"
            :src="file.url"
            alt=""
            loading="lazy"
          />
          <ZnIcon v-else :name="fileIcon(file)" :size="24" />
        </template>

        <template v-if="removable || downloadable" #action>
          <ZnButton
            v-if="downloadable"
            variant="text"
            icon-only
            :aria-label="downloadLabel"
            :title="downloadLabel"
            @click.stop="onDownload(file, index)"
          >
            <ZnIcon name="download" :size="20" />
          </ZnButton>
          <ZnButton
            v-if="removable"
            variant="text"
            icon-only
            :aria-label="removeLabel"
            :title="removeLabel"
            @click.stop="$emit('remove', file, index)"
          >
            <ZnIcon name="delete" :size="20" />
          </ZnButton>
        </template>
      </ZnListItem>
    </ZnList>

    <ul v-else class="zn-file-list__grid">
      <li
        v-for="(file, index) in files"
        :key="`${file.name}-${index}`"
        class="zn-file-list__cell"
      >
        <button
          type="button"
          class="zn-file-list__tile"
          :title="file.name"
          @click="$emit('click', file)"
        >
          <span class="zn-file-list__preview">
            <img
              v-if="hasPreview(file)"
              class="zn-file-list__preview-image"
              :src="file.url"
              alt=""
              loading="lazy"
            />
            <ZnIcon v-else :name="fileIcon(file)" :size="32" />
          </span>
          <span class="zn-file-list__name">{{ file.name }}</span>
          <span class="zn-file-list__meta">{{ fileMeta(file) }}</span>
        </button>

        <button
          v-if="downloadable"
          type="button"
          class="zn-file-list__download"
          :aria-label="downloadLabel"
          :title="downloadLabel"
          @click.stop="onDownload(file, index)"
        >
          <ZnIcon name="download" :size="16" />
        </button>

        <button
          v-if="removable"
          type="button"
          class="zn-file-list__remove"
          :aria-label="removeLabel"
          :title="removeLabel"
          @click.stop="$emit('remove', file, index)"
        >
          <ZnIcon name="close" :size="16" />
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ZnButton, ZnIcon, ZnList, ZnListItem } from '@zn-apps/ui-core'
import {
  extensionLabel,
  fileIcon,
  formatFileSize,
  isImageFile,
  saveFileCopy
} from '../helpers/files.js'

/**
 * ZnFileList — muestra archivos como lista o grilla.
 *
 * No modifica los datos: emite `click(file)` al elegir un archivo y
 * `remove(file, index)` cuando `removable` está activo (Xs en la esquina en
 * grilla, icono de papelera a la derecha en lista). Con `downloadable` muestra
 * la descarga: pide dónde guardar y escribe una copia con el nombre del archivo
 * (`saveFileCopy`), emitiendo `download(file, index)`. Los objetos son
 * `{ url, mimeType, name, size? }`.
 */
const props = defineProps({
  files: { type: Array, default: () => [] },
  /** `list` (filas compactas) o `grid` (tarjetas con preview). */
  layout: {
    type: String,
    default: 'list',
    validator: (value) => ['list', 'grid'].includes(value)
  },
  /** Miniaturas para imágenes (si `url` es accesible). */
  preview: { type: Boolean, default: true },
  /** Muestra la acción de eliminar. */
  removable: { type: Boolean, default: false },
  removeLabel: { type: String, default: 'Quitar archivo' },
  /** Muestra la acción de descargar (copia donde el usuario elija). */
  downloadable: { type: Boolean, default: false },
  downloadLabel: { type: String, default: 'Descargar archivo' }
})

const emit = defineEmits(['click', 'remove', 'download'])

function hasPreview(file) {
  return props.preview && isImageFile(file) && Boolean(file?.url)
}

function fileMeta(file) {
  return [extensionLabel(file), formatFileSize(file?.size)].filter(Boolean).join(' · ')
}

async function onDownload(file, index) {
  emit('download', file, index)
  await saveFileCopy(file)
}
</script>

<style scoped>
.zn-file-list {
  width: 100%;
  min-width: 0;
}

.zn-file-list__thumb {
  display: block;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  object-fit: cover;
}

/* ---- Grilla -------------------------------------------------------------- */
.zn-file-list__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.zn-file-list__cell {
  position: relative;
  min-width: 0;
}

.zn-file-list__tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 12px;
  background: var(--md-surface-container-low, var(--md-surface));
  color: var(--md-on-surface);
  font-family: 'Roboto', sans-serif;
  cursor: pointer;
  text-align: center;
}

.zn-file-list__tile:hover {
  background: var(--md-surface-container-high, var(--md-surface-variant));
}

.zn-file-list__tile:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.zn-file-list__preview {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 64px;
  overflow: hidden;
  border-radius: 8px;
  background: var(--md-surface-variant);
  color: var(--md-on-surface-variant);
}

.zn-file-list__preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.zn-file-list__name {
  display: -webkit-box;
  overflow: hidden;
  max-width: 100%;
  font-size: 0.8125rem;
  line-height: 1.25;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.zn-file-list__meta {
  overflow: hidden;
  max-width: 100%;
  color: var(--md-on-surface-variant);
  font-size: 0.6875rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.zn-file-list__download {
  position: absolute;
  bottom: -6px;
  right: -6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--md-secondary-container, var(--md-surface-variant));
  color: var(--md-on-secondary-container, var(--md-on-surface));
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.zn-file-list__download:hover {
  filter: brightness(1.08);
}

.zn-file-list__remove {
  position: absolute;
  top: -6px;
  right: -6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--md-error, #B3261E);
  color: var(--md-on-error, #FFFFFF);
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.zn-file-list__remove:hover {
  filter: brightness(1.08);
}
</style>
