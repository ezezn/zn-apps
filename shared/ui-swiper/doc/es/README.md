# @zn-apps/ui-swiper — manual de usuario

Un swiper/carrusel de contenido Material Design 3: coloca cards, dashlets o cualquier contenido como hijos directos y `ZnSwiper` los muestra de a una página (o varios por página), con indicadores, flechas laterales y avance automático opcionales.

- Paquete: `@zn-apps/ui-swiper` · Carpeta: `shared/ui-swiper/`
- English: [Read in English](../en/README.md)

## Instalación

```js
import { ZnSwiper } from '@zn-apps/ui-swiper'
```

La librería compone `@zn-apps/ui-core` (`ZnButton` y `ZnIcon` para las flechas), declarado como dependencia y externo en el build de la librería. Si tu build aliasa las fuentes compartidas, aliasa `@zn-apps/ui-swiper` **y** `@zn-apps/ui-core` a sus `src/index.js` en `vite.config.js` y `vitest.config.js`.

## Uso básico

Cada **hijo directo del slot por defecto** es una slide. No agregues un contenedor extra alrededor.

```vue
<script setup>
import { ZnSwiper } from '@zn-apps/ui-swiper'
import { ZnCard } from '@zn-apps/ui-core'

const items = [
  { title: 'Ingresos', body: 'Los ingresos recurrentes crecieron un 12%.' },
  { title: 'Clientes', body: '1 240 cuentas activas.' },
  { title: 'Bajas', body: 'Bajaron a 1,8% este trimestre.' }
]
</script>

<template>
  <ZnSwiper :interval="4000" autoplay>
    <ZnCard v-for="item in items" :key="item.title" variant="elevated" :title="item.title">
      <p>{{ item.body }}</p>
    </ZnCard>
  </ZnSwiper>
</template>
```

## Carrusel: más de un ítem por página

`per-view` define cuántas slides se ven a la vez. Con 6 cards y `:per-view="2"` hay 3 páginas; el indicador y las flechas avanzan de página en página.

```vue
<ZnSwiper :per-view="2" :gap="16" indicator-variant="lines">
  <ZnDashletCounter v-for="kpi in kpis" :key="kpi.label" v-bind="kpi" />
</ZnSwiper>
```

## Propiedades

| Propiedad | Tipo | Default | Descripción |
|---|---|---|---|
| `perView` | `number` | `1` | Slides visibles a la vez. `1` muestra una slide por página; valores mayores lo convierten en carrusel. |
| `gap` | `number` | `16` | Separación en px entre slides. |
| `arrows` | `boolean` | `true` | Muestra las flechas laterales. La flecha que apuntaría fuera del rango se oculta. |
| `arrowPlacement` | `'outside' \| 'overlay'` | `'outside'` | `outside` reserva un margen a los costados para que las flechas queden al lado del contenido y no lo tapen; `overlay` elimina ese margen y superpone las flechas sobre las slides. |
| `arrowVariant` | `'filled' \| 'tonal' \| 'elevated' \| 'outlined' \| 'text'` | `'elevated'` | Variante visual de las flechas, las mismas que ofrece `ZnButton`. |
| `arrowScheme` | `'primary' \| 'success' \| 'warning' \| 'info' \| 'error' \| 'neutral' \| 'default'` | `'default'` | Esquema de color aplicado sólo a las flechas. |
| `arrowColor` | `string` | `''` | Color semilla para las flechas; tiene prioridad sobre `arrowScheme`. |
| `indicators` | `boolean` | `true` | Muestra el indicador inferior. Se oculta solo cuando hay una única página. |
| `indicatorVariant` | `'dots' \| 'lines'` | `'dots'` | `dots` dibuja puntos (el activo se alarga); `lines` dibuja barras del mismo tamaño. |
| `autoplay` | `boolean` | `false` | Avanza automáticamente cada `interval`. |
| `interval` | `number` | `5000` | Período del avance automático en milisegundos (mínimo 1000). |
| `startPage` | `number` | `0` | Página inicial, desde cero. Al cambiarla se navega a esa página. |
| `ariaLabel` | `string` | `'Carousel'` | Nombre accesible de la región de slides. |
| `labels` | `object` | `{ previous: 'Previous slide', next: 'Next slide', slide: 'Go to slide' }` | Etiquetas accesibles de flechas e indicadores. Traducilas en cada app. |
| `scheme` | `'primary' \| 'success' \| 'warning' \| 'info' \| 'error' \| 'neutral' \| 'default'` | `'default'` | Esquema de color MD3 que heredan las slides. |
| `color` | `string` | `''` | Color semilla para el esquema; tiene prioridad sobre `scheme`. |

## Ubicación y variantes de las flechas

Por defecto las flechas quedan fuera de las slides: el swiper reserva el ancho de la flecha más una pequeña separación a cada lado, así ninguna card queda tapada. Usá `arrow-placement="overlay"` cuando las flechas deban flotar sobre el contenido y no se quiera ese margen.

```vue
<ZnSwiper arrow-placement="overlay" arrow-variant="tonal" arrow-scheme="primary" :per-view="2">
  <ZnCard v-for="card in cards" :key="card.title" :title="card.title" />
</ZnSwiper>
```

`arrow-variant` acepta `filled`, `tonal`, `elevated`, `outlined` y `text`, y `arrow-scheme`/`arrow-color` aplican a las flechas el esquema de color habitual de `ZnButton`.

## Eventos y métodos

| API | Descripción |
|---|---|
| `@change="page => …"` | Se emite con el índice de la nueva página cada vez que navegación, scroll o autoplay la cambian. |
| `next()` / `prev()` | Métodos expuestos (ref de template) para avanzar o retroceder una página. |
| `goTo(page)` | Método expuesto para saltar a una página; los valores se limitan al rango válido. |
| `page`, `pageCount`, `slideCount` | Refs expuestas con la página actual, la cantidad de páginas y la cantidad de slides. |

```vue
<script setup>
import { ref } from 'vue'
import { ZnSwiper } from '@zn-apps/ui-swiper'

const swiper = ref(null)
const page = ref(0)
</script>

<template>
  <ZnSwiper ref="swiper" :per-view="3" @change="page = $event">
    <!-- slides -->
  </ZnSwiper>

  <button type="button" @click="swiper.prev()">Atrás</button>
  <button type="button" @click="swiper.next()">Adelante</button>
</template>
```

## Comportamiento y accesibilidad

- Las slides se desplazan con overflow y scroll-snap nativos, así que el arrastre táctil funciona sin código extra; el indicador sigue la posición del scroll.
- El avance automático se pausa mientras el puntero está sobre el swiper, mientras el foco está dentro y cuando la pestaña del navegador está oculta.
- La región de slides es enfocable: ←/→ mueven una página, Home/End van a la primera/última. Flechas e indicadores son botones con etiquetas accesibles.
- Si el usuario prefiere movimiento reducido, los cambios de página son instantáneos y las transiciones del indicador se desactivan.
- Los colores salen de los tokens MD3 de la app (`--md-primary`, `--md-on-surface-variant`, `--md-outline`); el swiper no trae paleta propia y respeta los temas claro/oscuro y los esquemas locales.

## Ejemplos

Mirá la página `/swiper` del Kitchensink: un swiper de una card con autoplay, un carrusel de dashlets con `perView` e indicadores de línea, una demo de controles usando los métodos expuestos y un carrusel donde se alterna `arrow-placement` en vivo (margen por defecto vs `overlay` sin margen).
