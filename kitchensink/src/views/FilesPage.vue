<template>
  <DemoView view="files">
    <ZnSection title="1. Layout de lista" collapsible>
      <p class="section-desc">
        <code>layout="list"</code> (por defecto) muestra los archivos en filas compactas con
        icono y nombre, el tamaño abajo a la derecha de la descripción y una opción de
        quitar a la derecha.
      </p>          <ZnFileInput
            v-model="workingFiles"
            layout="list"
            :autoBase64="true"
            label="Documentos"
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
            hint="Arrastra los archivos encima también, o elige desde el diálogo."
            :remove-label="'Quitar archivo'"
          />
    </ZnSection>

    <ZnSection title="2. Grid con preview" collapsible>
      <p class="section-desc">
        <code>layout="grid"</code> muestra tarjetas con la miniatura (imágenes) o el icono de
        archivo, el nombre y el tamaño debajo. El botón de quitar aparece en la esquina
        superior derecha.
      </p>          <ZnFileInput
            v-model="gridFiles"
            layout="grid"
            accept="image/*"
            :remove-label="'Quitar archivo'"
          />
    </ZnSection>

    <ZnSection title="3. Múltiples archivos y varios tipos" collapsible>
      <p class="section-desc">
        Con <code>multiple</code> se acumulan archivos (imagenes + documentos). El campo
        <code>accept</code> filtra tanto el diálogo del sistema como las imágenes soltadas.
      </p>          <ZnFileInput
            v-model="multiFiles"
            multiple
            layout="grid"
            accept="image/*,.pdf,.doc,.docx"
            :autoBase64="true"
            :remove-label="'Quitar archivo'"
          />
    </ZnSection>

    <ZnSection title="4. Vista de solo lectura" collapsible>
      <p class="section-desc">
        Si no necesitas el selector, renderiza <code>ZnFileList</code> directamente con los
        mismos objetos. Con <code>clickable</code> cada archivo emite <code>click</code>.
      </p>

      <ZnFileList
        :files="readOnlyFiles"
        layout="list"
        :removable="false"
        @click="onFileClick"
      />
    </ZnSection>
  </DemoView>
</template>

<script setup>
import { ref } from 'vue'
import { ZnSection } from '@zn-apps/ui-core'
import { ZnFileInput, ZnFileList } from '@zn-apps/ui-file'
import DemoView from '../components/DemoView.vue'

const workingFiles = ref([])
const gridFiles = ref([])
const multiFiles = ref([])
const readOnlyFiles = ref([
  { url: '', mimeType: 'application/pdf', name: 'Informe trimestral.pdf', size: 120_000 },
  { url: '', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', name: 'Presupuesto 2026.xlsx' }
])

function onFileClick(file) {
  // En un caso real abrirías el archivo o lo subirías.
  alert(`Archivo seleccionado: ${file.name} (${(file.size / 1024).toFixed(1)} kB)`)
}
</script>

<style scoped>
.section-desc {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  line-height: 1.5;
}
</style>
