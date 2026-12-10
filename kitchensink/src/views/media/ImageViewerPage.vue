<template>
  <DemoView view="media-viewer">
    <ZnSection title="1. Galería con índice inicial" collapsible :columns="1">
      <p class="section-desc">
        <code>ZnImageViewer</code> recibe un array de imágenes y un
        <code>index</code> de inicio. Cambia de imagen con las flechas, los
        indicadores, el arrastre táctil o el teclado (←/→). El zoom se reinicia
        al cambiar de página.
      </p>

      <ZnImageViewer
        v-model:index="currentIndex"
        :images="mediaImages"
        :labels="viewerLabels"
        aria-label="Galería de paisajes"
        @change="onChange"
        @zoom="onZoom"
      />

      <ZnRow padding="0" gap="8px" wrap class="viewer-status">
        <ZnChip variant="suggestion" size="small" :label="`Índice: ${currentIndex}`" />
        <ZnChip variant="suggestion" size="small" :label="`Zoom: ${Math.round(zoom * 100)}%`" />
        <ZnChip
          variant="suggestion"
          size="small"
          :label="mediaImages[currentIndex]?.name || ''"
        />
      </ZnRow>
    </ZnSection>

    <ZnSection title="2. Una sola imagen con pantalla completa" collapsible :columns="1">
      <p class="section-desc">
        Con una sola imagen no aparecen flechas ni indicadores. El botón de
        pantalla completa usa la Fullscreen API; si el navegador la rechaza, el
        visor ocupa la ventana con una capa fija. Dentro, arrastra la imagen
        ampliada para mover el viewport y usa <code>0</code> para reiniciar el
        zoom.
      </p>

      <ZnImageViewer
        :images="mediaImages[1]"
        :labels="viewerLabels"
        aria-label="Vista individual"
      />
    </ZnSection>

    <ZnSection title="3. Objetos de ui-file y objetos propios" collapsible :columns="1">
      <p class="section-desc">
        Además de cadenas, cada entrada puede ser un objeto
        <code>{ url, alt, name }</code> o un archivo de <code>ui-file</code>
        (<code>{ url, mimeType, name }</code>). El orden del array es el orden de
        las páginas y <code>v-model:index</code> permite controlarlo desde fuera.
      </p>

      <ZnImageViewer
        ref="fileViewer"
        :images="fileLikeImages"
        :labels="viewerLabels"
        aria-label="Imágenes con metadatos"
      />

      <ZnRow padding="0" gap="8px" wrap class="viewer-actions">
        <ZnButton variant="outlined" @click="goFirst">Primera</ZnButton>
        <ZnButton variant="outlined" @click="goMiddle">Segunda</ZnButton>
        <ZnButton variant="outlined" @click="goLast">Tercera</ZnButton>
      </ZnRow>
    </ZnSection>
  </DemoView>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ZnButton, ZnChip, ZnRow, ZnSection } from '@zn-apps/ui-core'
import { ZnImageViewer } from '@zn-apps/ui-media'
import { mediaImages } from '../../data/media-demo.js'
import DemoView from '../../components/DemoView.vue'

const currentIndex = ref(1)
const zoom = ref(1)

const viewerLabels = {
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  reset: 'Reiniciar zoom',
  fullscreen: 'Pantalla completa',
  exitFullscreen: 'Salir de pantalla completa',
  close: 'Cerrar',
  previous: 'Imagen anterior',
  next: 'Imagen siguiente',
  slide: 'Ir a la imagen',
  toolbar: 'Controles de imagen'
}

const fileLikeImages = computed(() =>
  mediaImages.map((image) => ({
    url: image.url,
    mimeType: 'image/svg+xml',
    name: image.name
  }))
)

const fileViewer = ref(null)

function onChange(index) {
  currentIndex.value = index
  zoom.value = 1
}

function onZoom(value) {
  zoom.value = value
}

function goFirst() {
  fileViewer.value?.goTo(0)
}

function goMiddle() {
  fileViewer.value?.goTo(1)
}

function goLast() {
  fileViewer.value?.goTo(2)
}
</script>

<style scoped>
.section-desc {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  line-height: 1.5;
}

.viewer-status,
.viewer-actions {
  margin-top: 12px;
}
</style>
