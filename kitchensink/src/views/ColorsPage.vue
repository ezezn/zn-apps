<template>
  <DemoView view="colors">
    <ZnSection title="1. Esquema por defecto (claro y oscuro)" collapsible :columns="2">
      <p class="section-desc section-desc--full">
        Todos los roles MD3 se generan a partir de una semilla. La semilla por
        defecto es <code>#6750A4</code>; las tablas leen los tokens vivos que
        <code>ZnApp</code> resuelve como variables <code>--md-*</code> en cada
        tema. La muestra “Aa” usa el color de texto con mayor contraste.
      </p>

      <div v-for="mode in MODES" :key="mode" class="color-panel">
        <header class="color-panel__header">
          <span class="color-panel__title">{{ mode === 'light' ? 'Modo claro' : 'Modo oscuro' }}</span>
          <code>{{ DEFAULT_SEED_COLOR }}</code>
        </header>
        <ColorTokenTable :scheme="defaultSchemes[mode]" />
      </div>
    </ZnSection>

    <ZnSection title="2. Esquemas semánticos" collapsible :columns="3">
      <p class="section-desc section-desc--full">
        Pasa <code>scheme="success"</code>, <code>warning</code>,
        <code>info</code>, <code>error</code>, <code>neutral</code> o
        <code>primary</code> a cualquier contenedor o control. El subárbol
        hereda los tokens por cascada, por lo que botones, chips e iconos
        mantienen el contraste.
      </p>

      <div v-for="sample in semanticSamples" :key="sample.name" class="semantic-sample">
        <ZnCard
          :scheme="sample.name"
          :title="sample.name"
          variant="filled"
          class="semantic-sample__card"
        >
          <p class="semantic-sample__text">
            Contenido sobre <code>primary-container</code> del esquema.
          </p>
          <div class="semantic-sample__actions">
            <ZnButton variant="filled">Acción</ZnButton>
            <ZnButton variant="outlined">Secundaria</ZnButton>
          </div>
        </ZnCard>
        <div class="semantic-sample__meta">
          <code>semilla {{ sample.seed }}</code>
          <span
            v-for="token in sample.swatches"
            :key="token.key"
            class="semantic-sample__swatch"
            :style="{ backgroundColor: token.value }"
            :title="`${token.key}: ${token.value}`"
          />
        </div>
      </div>
    </ZnSection>

    <ZnSection title="3. Color personalizado" collapsible :columns="1">
      <p class="section-desc section-desc--full">
        <code>ZnColorInput</code> emite un hexadecimal válido. Con él se genera
        un esquema completo que puedes aplicar a una card, una sección o a toda
        la app con <code>ZnApp color</code>.
      </p>

      <div class="custom-controls">
        <ZnColorInput
          v-model="customSeed"
          label="Semilla del esquema"
          class="custom-controls__input"
        />
        <div class="custom-controls__actions">
          <ZnButton
            v-for="preset in presetSeeds"
            :key="preset.label"
            variant="text"
            @click="customSeed = preset.seed"
          >{{ preset.label }}</ZnButton>
        </div>
      </div>

      <div class="custom-preview">
        <div class="color-panel">
          <header class="color-panel__header">
            <span class="color-panel__title">Tokens generados ({{ activeMode === 'dark' ? 'oscuro' : 'claro' }})</span>
            <code>{{ customSeed }}</code>
          </header>
          <ColorTokenTable :scheme="customScheme" />
        </div>

        <div class="custom-preview__cards">
          <ZnCard :color="customSeed" title="Card con color personalizado">
            <p class="semantic-sample__text">
              Esta card genera su propio esquema con la semilla elegida; el
              texto y los iconos se ajustan para mantener legibilidad.
            </p>
            <div class="semantic-sample__actions">
              <ZnButton variant="filled">Confirmar</ZnButton>
              <ZnButton variant="tonal">Ver detalle</ZnButton>
              <ZnChip variant="filter" selected>
                <ZnIcon name="palette" />
                Muestra
              </ZnChip>
            </div>
          </ZnCard>

          <ZnCard :color="customSeed" variant="outlined" title="Variante outlined">
            <p class="semantic-sample__text">
              Las variantes <code>elevated</code> y <code>outlined</code> usan
              una superficie teñida en lugar del contenedor primario.
            </p>
            <ZnSwitch v-model="demoSwitch" label="Hereda el esquema" />
          </ZnCard>
        </div>
      </div>
    </ZnSection>
  </DemoView>
</template>

<script setup>
import { computed, ref } from 'vue'
import DemoView from '../components/DemoView.vue'
import ColorTokenTable from '../components/ColorTokenTable.vue'
import { readCssScheme } from '../data/color-scheme-tokens.js'
import {
  ZnSection,
  ZnCard,
  ZnButton,
  ZnChip,
  ZnIcon,
  ZnSwitch,
  ZnColorInput,
  DEFAULT_SEED_COLOR,
  SCHEME_VARIANTS,
  createColorScheme,
  useThemeMode
} from '@zn-apps/ui-core'

const MODES = ['light', 'dark']
const SEMANTIC_NAMES = ['success', 'warning', 'info', 'error', 'neutral', 'primary']
const { mode: activeMode } = useThemeMode()

const customSeed = ref('#00695C')
const demoSwitch = ref(true)

const defaultSchemes = {
  light:
    readCssScheme('zn-theme-light') ||
    createColorScheme(DEFAULT_SEED_COLOR, { mode: 'light' }),
  dark:
    readCssScheme('zn-theme-dark') ||
    createColorScheme(DEFAULT_SEED_COLOR, { mode: 'dark' })
}

const customScheme = computed(() =>
  createColorScheme(customSeed.value, { mode: activeMode.value })
)

const presetSeeds = [
  { label: 'Esmeralda', seed: '#00695C' },
  { label: 'Océano', seed: '#1565C0' },
  { label: 'Ámbar', seed: '#EF6C00' }
]

function swatchesFor(seed) {
  const scheme = createColorScheme(seed, { mode: activeMode.value })
  return [
    { key: 'primary', value: scheme.primary },
    { key: 'primaryContainer', value: scheme.primaryContainer },
    { key: 'onPrimaryContainer', value: scheme.onPrimaryContainer }
  ]
}

const semanticSamples = computed(() =>
  SEMANTIC_NAMES.map((name) => ({
    name,
    seed: SCHEME_VARIANTS[name],
    swatches: swatchesFor(SCHEME_VARIANTS[name])
  }))
)
</script>

<style scoped>
.color-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.color-panel__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.color-panel__title {
  font-weight: 500;
}

.semantic-sample {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.semantic-sample__card :deep(.zn-card__content) {
  gap: 8px;
}

.semantic-sample__text {
  margin: 0;
  line-height: 1.45;
}

.semantic-sample__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.semantic-sample__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--md-on-surface-variant);
}

.semantic-sample__swatch {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid var(--md-outline-variant);
}

.custom-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 16px;
}

.custom-controls__input {
  max-width: 280px;
}

.custom-controls__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.custom-preview {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.custom-preview__cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

@media (max-width: 800px) {
  .custom-preview {
    grid-template-columns: 1fr;
  }
}
</style>
