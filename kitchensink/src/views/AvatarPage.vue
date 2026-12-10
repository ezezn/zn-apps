<template>
  <DemoView view="avatar">
    <ZnSection title="1. Formas y tamaños" collapsible>
      <p class="section-desc">
        <code>ZnAvatar</code> recorta la imagen en cuadrado y centrada. <code>shape</code> elige la
        forma Material You: <code>circular</code> (por defecto), <code>rounded</code> (cuadrado
        redondeado) o <code>square</code>. <code>size</code> acepta px o cualquier unidad CSS.
      </p>

      <div class="avatar-row">
        <figure v-for="shape in shapes" :key="shape" class="avatar-item">
          <ZnAvatar :src="sampleBase64" :alt="shape" :size="64" :shape="shape" />
          <figcaption>{{ shape }}</figcaption>
        </figure>
      </div>

      <div class="avatar-row">
        <figure v-for="size in sizes" :key="size" class="avatar-item">
          <ZnAvatar :src="sampleBase64" :alt="`${size}px`" :size="size" shape="rounded" />
          <figcaption>{{ size }}px</figcaption>
        </figure>
      </div>

      <p class="section-desc">
        Con <code>src</code> vacío o una imagen rota se muestra el slot
        <code>#fallback</code>; sin slot, un icono de persona.
      </p>
      <div class="avatar-row">
        <ZnAvatar :size="48" shape="circular" />
        <ZnAvatar :size="48" shape="rounded">
          <template #fallback><span class="avatar-initials">AB</span></template>
        </ZnAvatar>
        <ZnAvatar :size="48" shape="square">
          <template #fallback><ZnIcon name="person" :size="24" /></template>
        </ZnAvatar>
      </div>
    </ZnSection>

    <ZnSection title="2. URL o base64" collapsible>
      <p class="section-desc">
        <code>src</code> admite una URL, una ruta de assets o una data URL en base64.
      </p>

      <div class="avatar-row">
        <figure class="avatar-item">
          <ZnAvatar :src="pwaIconUrl" alt="Icono de la PWA" :size="56" shape="rounded" />
          <figcaption>URL / ruta</figcaption>
        </figure>
        <figure class="avatar-item">
          <ZnAvatar :src="sampleBase64" alt="Avatar de ejemplo" :size="56" shape="rounded" />
          <figcaption>base64</figcaption>
        </figure>
      </div>
    </ZnSection>

    <ZnSection title="3. Selector de archivo + downscale" collapsible>
      <p class="section-desc">
        Elegí una imagen y <code>downscaleImageFile()</code> la recorta en cuadrado y la reduce al
        preset elegido. El resultado es una data URL lista para guardarse en una base de datos.
        Los presets coinciden con los tamaños que usa una PWA (48, 96, 192, 384 y 512).
      </p>

      <div class="avatar-presets">
        <ZnChip
          v-for="(px, name) in AVATAR_PRESETS"
          :key="name"
          :label="`${name} · ${px}px`"
          variant="filter"
          clickable
          :selected="preset === name"
          @click="preset = name"
        />
      </div>

      <div class="avatar-controls">
        <ZnButton variant="filled" @click="fileInput?.click()">
          <template #icon><ZnIcon name="upload" :size="18" /></template>
          Elegir imagen
        </ZnButton>
        <input
          ref="fileInput"
          class="avatar-file"
          type="file"
          accept="image/*"
          @change="onFile"
        />
        <ZnButton
          v-if="result"
          variant="tonal"
          @click="applyToProfile"
        >Usar como avatar del perfil</ZnButton>
      </div>

      <p v-if="error" class="avatar-error" role="alert">{{ error }}</p>

      <div v-if="result" class="avatar-result">
        <ZnAvatar :src="result.dataUrl" alt="Resultado del downscale" :size="96" shape="rounded" />
        <ul class="avatar-meta">
          <li>Tamaño: {{ result.width }} × {{ result.height }} px</li>
          <li>Peso: {{ formatBytes(result.bytes) }}</li>
          <li>Formato: {{ result.type }} · preset {{ preset }}</li>
        </ul>
      </div>
    </ZnSection>

    <ZnSection title="4. Perfil y lista de usuarios" collapsible>
      <p class="section-desc">
        El avatar del perfil elegido arriba se muestra junto al nombre en el menú lateral y en las
        listas de la app. Estos son los usuarios de ejemplo del catálogo.
      </p>

      <ul class="avatar-list">
        <li class="avatar-list__item">
          <ZnAvatar :src="profile.avatar" :alt="profile.name" :size="40" shape="circular">
            <template #fallback><span class="avatar-initials">{{ initials }}</span></template>
          </ZnAvatar>
          <span class="avatar-list__identity">
            <strong>{{ profile.name }}</strong>
            <span>Tu perfil (settings.user)</span>
          </span>
        </li>
        <li v-for="member in team" :key="member.name" class="avatar-list__item">
          <ZnAvatar :size="40" shape="circular">
            <template #fallback><span class="avatar-initials">{{ member.initials }}</span></template>
          </ZnAvatar>
          <span class="avatar-list__identity">
            <strong>{{ member.name }}</strong>
            <span>{{ member.role }}</span>
          </span>
        </li>
      </ul>
    </ZnSection>
  </DemoView>
</template>

<script setup>
import { ref } from 'vue'
import {
  AVATAR_PRESETS,
  ZnAvatar,
  ZnButton,
  ZnChip,
  ZnIcon,
  ZnSection,
  downscaleImageFile
} from '@zn-apps/ui-core'
import DemoView from '../components/DemoView.vue'
import { useProfile } from '../composables/useProfile.js'

const shapes = ['circular', 'rounded', 'square']
const sizes = [24, 40, 64, 96]

// SVG de ejemplo en base64: demuestra `src` como data URL.
const sampleBase64 =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5NiA5NiI+PHJlY3Qgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2IiBmaWxsPSIjRkZEOEE4Ii8+PGNpcmNsZSBjeD0iNDgiIGN5PSI0MCIgcj0iMjIiIGZpbGw9IiNGMDhDMDAiLz48Y2lyY2xlIGN4PSI0MCIgY3k9IjM2IiByPSI0IiBmaWxsPSIjM0UyNzIzIi8+PGNpcmNsZSBjeD0iNTYiIGN5PSIzNiIgcj0iNCIgZmlsbD0iIzNFMjcyMyIvPjxwYXRoIGQ9Ik0zOCA1MHExMCA4IDIwIDAiIHN0cm9rZT0iIzNFMjcyMyIgc3Ryb2tlLXdpZHRoPSI0IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4='

const pwaIconUrl = `${import.meta.env.BASE_URL}pwa-icon.svg`

const { profile, initials, setAvatar } = useProfile()

const team = [
  { name: 'Ada Lovelace', initials: 'AL', role: 'Arquitectura' },
  { name: 'Grace Hopper', initials: 'GH', role: 'Compiladores' },
  { name: 'Alan Turing', initials: 'AT', role: 'Investigación' }
]

const preset = ref('medium')
const fileInput = ref(null)
const result = ref(null)
const error = ref('')

async function onFile(event) {
  const file = event.target.files?.[0]
  if (!file) return
  error.value = ''
  result.value = null
  try {
    result.value = await downscaleImageFile(file, { size: preset.value })
  } catch (err) {
    error.value = `No se pudo procesar la imagen: ${err.message}`
  } finally {
    event.target.value = ''
  }
}

function applyToProfile() {
  if (result.value?.dataUrl) setAvatar(result.value.dataUrl)
}

function formatBytes(bytes) {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} kB`
}
</script>

<style scoped>
.section-desc {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  line-height: 1.5;
}

.avatar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
  margin-bottom: 16px;
}

.avatar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 0.75rem;
  color: var(--md-on-surface-variant);
}

.avatar-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.avatar-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.avatar-file {
  display: none;
}

.avatar-error {
  margin: 12px 0 0;
  color: var(--md-error);
}

.avatar-result {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
  padding: 12px;
  border-radius: 12px;
  background: var(--md-surface-variant);
}

.avatar-meta {
  margin: 0;
  padding-left: 18px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.6;
}

.avatar-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.avatar-list__item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 12px;
}

.avatar-list__item:hover {
  background: color-mix(in srgb, var(--md-on-surface) 6%, transparent);
}

.avatar-list__identity {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.avatar-list__identity span {
  color: var(--md-on-surface-variant);
  font-size: 0.8rem;
}

.avatar-initials {
  font-size: 0.8em;
  font-weight: 600;
  letter-spacing: 0.5px;
}
</style>
