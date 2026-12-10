<template>
  <DemoView view="media-cropper">
    <ZnSection title="1. Recorte cuadrado con forma seleccionable" collapsible :columns="1">
      <p class="section-desc">
        <code>ZnImageCropper</code> muestra la imagen cubriendo el marco: arrástrala
        para reposicionarla y ajusta el zoom con los botones, el rango o la
        rueda. La zona oscurecida es la que se descarta. Con
        <code>v-model:shape</code> cambias entre rectángulo, redondeado y círculo.
      </p>

      <ZnImageCropper
        ref="squareCropper"
        :src="mediaImages[0].url"
        v-model:shape="squareShape"
        :aspect="1"
        :output-width="400"
        :labels="cropperLabels"
        @crop="squareResult = $event"
        @save="onSaveSquare"
      />

      <div v-if="squareResult" class="crop-result">
        <span class="showcase-label">Resultado</span>
        <img class="crop-result__image" :src="squareResult.dataUrl" alt="Recorte cuadrado" />
        <p class="crop-result__meta">
          {{ squareResult.width }} × {{ squareResult.height }} px ·
          {{ squareResult.mimeType }} · {{ squareResult.shape }}
        </p>
      </div>
    </ZnSection>

    <ZnSection title="2. Aspecto panorámico con esquinas redondeadas" collapsible :columns="1">
      <p class="section-desc">
        <code>aspect</code> define la relación del marco y el alto de salida;
        <code>shapes</code> limita las formas ofrecidas, así que con una sola
        desaparece el selector. El ancho del canvas se fija con
        <code>output-width</code>.
      </p>

      <ZnImageCropper
        :src="mediaImages[1].url"
        :aspect="16 / 9"
        :shapes="['rounded']"
        shape="rounded"
        :output-width="640"
        :max-zoom="3"
        :labels="cropperLabels"
        @save="coverResult = $event"
      />

      <div v-if="coverResult" class="crop-result">
        <span class="showcase-label">Resultado</span>
        <img class="crop-result__image crop-result__image--wide" :src="coverResult.dataUrl" alt="Recorte panorámico" />
        <p class="crop-result__meta">{{ coverResult.width }} × {{ coverResult.height }} px</p>
      </div>
    </ZnSection>

    <ZnSection title="3. Avatar circular listo para guardar" collapsible :columns="1">
      <p class="section-desc">
        El caso típico de un avatar: marco cuadrado, forma circular, salida de
        256 px en PNG con transparencia y sin botones propios
        (<code>:show-actions="false"</code>) para integrarlo dentro de un
        <code>ZnDialog</code>. Recibe un data URL desde un
        <code>&lt;input type="file"&gt;</code> o un archivo de
        <code>ui-file</code>.
      </p>

      <ZnRow padding="0" gap="16px" align="center" wrap>
        <ZnAvatar :src="avatarResult?.dataUrl || avatarImage" :size="96" shape="circular" />
        <div class="avatar-actions">
          <input
            ref="fileInput"
            class="avatar-actions__input"
            type="file"
            accept="image/*"
            @change="pickFile"
          />
          <ZnButton variant="outlined" @click="fileInput?.click()">Elegir imagen</ZnButton>
          <ZnButton variant="text" :disabled="!avatarSource" @click="cropAvatar">
            Recortar avatar
          </ZnButton>
        </div>
      </ZnRow>

      <ZnImageCropper
        v-if="avatarSource"
        ref="avatarCropper"
        :src="avatarSource"
        :aspect="1"
        :shapes="['circle']"
        shape="circle"
        :output-width="256"
        :show-actions="false"
        :labels="cropperLabels"
      />
    </ZnSection>

    <ZnSection title="4. Salida del recorte" collapsible :expanded="false" :columns="1">
      <ZnBox variant="outlined" class="crop-output">
        <span class="showcase-label">Objeto emitido por save/crop</span>
        <pre class="json-dump">{{ resultJson }}</pre>
      </ZnBox>
    </ZnSection>
  </DemoView>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ZnAvatar, ZnBox, ZnButton, ZnRow, ZnSection } from '@zn-apps/ui-core'
import { ZnImageCropper } from '@zn-apps/ui-media'
import { avatarImage, mediaImages } from '../../data/media-demo.js'
import DemoView from '../../components/DemoView.vue'

const squareCropper = ref(null)
const avatarCropper = ref(null)
const squareShape = ref('rect')
const squareResult = ref(null)
const coverResult = ref(null)
const avatarResult = ref(null)
const avatarSource = ref('')
const fileInput = ref(null)

const cropperLabels = {
  zoom: 'Zoom',
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  reset: 'Reiniciar',
  shape: 'Forma del recorte',
  rect: 'Rectángulo',
  rounded: 'Redondeado',
  circle: 'Círculo',
  crop: 'Recortar',
  cancel: 'Cancelar'
}

const resultJson = computed(() =>
  JSON.stringify(
    {
      dataUrl: `${String(squareResult.value?.dataUrl || '').slice(0, 48)}…`,
      width: squareResult.value?.width ?? null,
      height: squareResult.value?.height ?? null,
      shape: squareResult.value?.shape ?? null,
      mimeType: squareResult.value?.mimeType ?? null
    },
    null,
    2
  )
)

function onSaveSquare(result) {
  squareResult.value = result
}

function pickFile(event) {
  const file = event.target?.files?.[0]
  if (event.target) event.target.value = ''
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    avatarSource.value = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

async function cropAvatar() {
  const result = await avatarCropper.value?.save()
  if (result) avatarResult.value = result
}
</script>

<style scoped>
.section-desc {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  line-height: 1.5;
}

.crop-result {
  margin-top: 16px;
}

.crop-result__image {
  display: block;
  width: 160px;
  height: 160px;
  border: 1px solid var(--md-outline-variant);
  border-radius: 8px;
  object-fit: cover;
}

.crop-result__image--wide {
  width: 240px;
  height: auto;
  aspect-ratio: 16 / 9;
}

.crop-result__meta {
  margin: 8px 0 0;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
}

.avatar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.avatar-actions__input {
  display: none;
}

.crop-output {
  margin-top: 16px;
}

.showcase-label {
  display: block;
  margin-bottom: 8px;
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.json-dump {
  overflow-x: auto;
  max-height: 320px;
  margin: 0;
  padding: 12px;
  border-radius: 8px;
  background: var(--md-surface-container-low);
  font-family: monospace;
  font-size: 0.8125rem;
  line-height: 1.5;
}
</style>
