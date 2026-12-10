<template>
  <DemoView view="swiper">
    <ZnSection title="1. Swiper básico con autoplay" collapsible>
      <p class="section-desc">
        Una card por slide, indicador de puntos, flechas laterales y avance automático cada 4 segundos.
        El avance se pausa al pasar el puntero o al enfocar el swiper.
      </p>

      <ZnSwiper
        :interval="4000"
        autoplay
        aria-label="Novedades de la app"
        :labels="labels"
        @change="basicPage = $event"
      >
        <ZnCard
          v-for="item in updates"
          :key="item.title"
          variant="filled"
          :title="item.title"
        >
          <p class="slide-text">{{ item.body }}</p>
        </ZnCard>
      </ZnSwiper>

      <p class="swiper-status">Página {{ basicPage + 1 }} · {{ labels.slide }}</p>
    </ZnSection>

    <ZnSection title="2. Carrusel de dashlets" collapsible>
      <p class="section-desc">
        Dos slides visibles por página (<code>perView=2</code>) con indicadores de línea. Las flechas
        avanzan de a una página.
      </p>

      <ZnSwiper
        :per-view="2"
        :gap="16"
        indicator-variant="lines"
        aria-label="Indicadores"
        :labels="labels"
      >
        <ZnDashletCounter
          v-for="kpi in kpis"
          :key="kpi.label"
          :value="kpi.value"
          :label="kpi.label"
          :subtitle="kpi.subtitle"
          :icon="kpi.icon"
          :variant="kpi.variant"
          :height="110"
        />
      </ZnSwiper>
    </ZnSection>

    <ZnSection title="3. Sólo indicadores de línea" collapsible>
      <p class="section-desc">
        Swiper sin flechas (<code>:arrows="false"</code>) y con indicadores de línea clickeables.
        El contenido se puede arrastrar con el dedo o el trackpad.
      </p>

      <ZnSwiper
        :arrows="false"
        indicator-variant="lines"
        aria-label="Tarjetas de información"
        :labels="labels"
      >
        <ZnCard
          v-for="card in cards"
          :key="card.title"
          variant="outlined"
          :title="card.title"
        >
          <p class="slide-text">{{ card.body }}</p>
        </ZnCard>
      </ZnSwiper>
    </ZnSection>

    <ZnSection title="4. Control manual con métodos expuestos" collapsible>
      <p class="section-desc">
        El swiper expone <code>next()</code>, <code>prev()</code> y <code>goTo(página)</code>, además
        de los refs <code>page</code>, <code>pageCount</code> y <code>slideCount</code>.
      </p>

      <div class="swiper-controls">
        <ZnButton variant="outlined" @click="manualSwiper?.prev()">Anterior</ZnButton>
        <ZnButton variant="outlined" @click="manualSwiper?.goTo(0)">Primera</ZnButton>
        <ZnButton variant="filled" @click="manualSwiper?.next()">Siguiente</ZnButton>
      </div>

      <ZnSwiper
        ref="manualSwiper"
        aria-label="Pasos"
        :labels="labels"
        @change="manualPage = $event"
      >
        <ZnCard
          v-for="step in steps"
          :key="step.title"
          variant="elevated"
          :title="step.title"
        >
          <p class="slide-text">{{ step.body }}</p>
        </ZnCard>
      </ZnSwiper>

      <p class="swiper-status">
        Página {{ manualPage + 1 }} de {{ manualSwiper?.pageCount ?? 1 }} · {{ manualSwiper?.slideCount ?? 0 }} slides
      </p>
    </ZnSection>

    <ZnSection title="5. Ubicación y variantes de las flechas" collapsible>
      <p class="section-desc">
        Por defecto (<code>arrow-placement="outside"</code>) las flechas reservan margen a los
        costados en vez de superponerse con las cards. Con <code>arrow-placement="overlay"</code> ese
        margen se elimina y las flechas flotan sobre el contenido. <code>arrow-variant</code> acepta
        las mismas variantes que <code>ZnButton</code>; también se pueden ajustar
        <code>arrow-scheme</code> y <code>arrow-color</code>.
      </p>

      <div class="swiper-controls">
        <ZnButton
          v-for="placement in arrowPlacements"
          :key="placement"
          variant="outlined"
          toggle
          :selected="arrowPlacement === placement"
          @update:selected="arrowPlacement = placement"
        >{{ placement }}</ZnButton>
      </div>

      <div class="swiper-controls">
        <ZnButton
          v-for="variant in arrowVariants"
          :key="variant"
          variant="outlined"
          toggle
          :selected="arrowVariant === variant"
          @update:selected="arrowVariant = variant"
        >{{ variant }}</ZnButton>
      </div>

      <ZnSwiper
        :per-view="2"
        :arrow-placement="arrowPlacement"
        :arrow-variant="arrowVariant"
        arrow-scheme="primary"
        aria-label="Ubicación de las flechas"
        :labels="labels"
      >
        <ZnCard
          v-for="card in cards"
          :key="card.title"
          variant="outlined"
          :title="card.title"
        >
          <p class="slide-text">{{ card.body }}</p>
        </ZnCard>
      </ZnSwiper>
    </ZnSection>
  </DemoView>
</template>

<script setup>
import { ref } from 'vue'
import DemoView from '../components/DemoView.vue'
import { ZnButton, ZnCard, ZnSection } from '@zn-apps/ui-core'
import { ZnDashletCounter } from '@zn-apps/ui-data-dashlet'
import { ZnSwiper } from '@zn-apps/ui-swiper'

const labels = {
  previous: 'Diapositiva anterior',
  next: 'Diapositiva siguiente',
  slide: 'Ir a la diapositiva'
}

const updates = [
  { title: 'Nuevo tablero', body: 'Los indicadores principales ahora se agrupan en un tablero con cards MD3.' },
  { title: 'Temas dinámicos', body: 'Cambiá la semilla de color y todo el esquema se recalcula con contraste AA.' },
  { title: 'Sin conexión', body: 'El catálogo se instala como PWA y sigue disponible sin red.' },
  { title: 'Atajos', body: 'Flechas izquierda y derecha recorren las páginas cuando el swiper tiene foco.' }
]

const kpis = [
  { value: 128, label: 'Usuarios', subtitle: 'Activos', icon: 'people', variant: 'primary' },
  { value: 250, label: 'Objetivo', subtitle: 'Este mes', icon: 'flag', variant: 'success' },
  { value: 87, label: 'Sesiones', subtitle: 'Hoy', icon: 'trending_up', variant: 'info' },
  { value: 12, label: 'Alertas', subtitle: 'Pendientes', icon: 'warning', variant: 'warning' }
]

const cards = [
  { title: 'Diseño centralizado', body: 'Los tokens --md-* y los componentes Zn* viven en ui-core.' },
  { title: 'Librerías aisladas', body: 'Cada librería se compila por separado y compone sólo hacia abajo.' },
  { title: 'Apps autónomas', body: 'Cada app es una PWA con su manifiesto, service worker y ruta base.' },
  { title: 'Documentación bilingüe', body: 'Los manuales de usuario se mantienen en inglés y español.' }
]

const steps = [
  { title: 'Paso 1', body: 'Envolvé las slides con ZnSwiper y ajustá perView según el ancho disponible.' },
  { title: 'Paso 2', body: 'Elegí dots o lines para el indicador y activá las flechas si hacen falta.' },
  { title: 'Paso 3', body: 'Si usás autoplay, interval define el tiempo entre páginas en milisegundos.' }
]

const arrowVariants = ['filled', 'tonal', 'elevated', 'outlined', 'text']
const arrowVariant = ref('tonal')
const arrowPlacements = ['outside', 'overlay']
const arrowPlacement = ref('outside')

const basicPage = ref(0)
const manualPage = ref(0)
const manualSwiper = ref(null)
</script>

<style scoped>
.section-desc {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  line-height: 1.5;
}

.slide-text {
  margin: 0;
  color: var(--md-on-surface-variant);
  line-height: 1.5;
}

.swiper-status {
  margin: 12px 0 0;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
}

.swiper-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
</style>
