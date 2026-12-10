# @zn-apps/ui-swiper — user manual

A Material Design 3 content swiper/carousel: put cards, dashlets or any content as direct children and `ZnSwiper` shows them one page at a time (or several per page), with optional indicators, side arrows and autoplay.

- Package: `@zn-apps/ui-swiper` · Folder: `shared/ui-swiper/`
- Spanish: [Leer en español](../es/README.md)

## Installation

```js
import { ZnSwiper } from '@zn-apps/ui-swiper'
```

The library composes `@zn-apps/ui-core` (`ZnButton` and `ZnIcon` for the arrows), declared as a dependency and kept external in the library build. If your build aliases shared sources, alias `@zn-apps/ui-swiper` **and** `@zn-apps/ui-core` to their `src/index.js` in `vite.config.js` and `vitest.config.js`.

## Basic usage

Every **direct child of the default slot** becomes one slide. Do not add a wrapper element around them.

```vue
<script setup>
import { ZnSwiper } from '@zn-apps/ui-swiper'
import { ZnCard } from '@zn-apps/ui-core'

const items = [
  { title: 'Revenue', body: 'Monthly recurring revenue grew 12%.' },
  { title: 'Customers', body: '1 240 active accounts.' },
  { title: 'Churn', body: 'Down to 1.8% this quarter.' }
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

## Carousel: more than one item per page

`per-view` sets how many slides are visible at once. With 6 cards and `:per-view="2"` you get 3 pages; the indicator and arrows move page by page.

```vue
<ZnSwiper :per-view="2" :gap="16" indicator-variant="lines">
  <ZnDashletCounter v-for="kpi in kpis" :key="kpi.label" v-bind="kpi" />
</ZnSwiper>
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `perView` | `number` | `1` | Slides visible at once. `1` shows one slide per page; larger values turn it into a carousel. |
| `gap` | `number` | `16` | Space in px between slides. |
| `arrows` | `boolean` | `true` | Shows the left/right arrow buttons. An arrow pointing past an edge is hidden. |
| `arrowPlacement` | `'outside' \| 'overlay'` | `'outside'` | `outside` reserves a side margin so the arrows sit next to the content instead of covering it; `overlay` removes that margin and floats the arrows on top of the slides. |
| `arrowVariant` | `'filled' \| 'tonal' \| 'elevated' \| 'outlined' \| 'text'` | `'elevated'` | Visual variant of the arrow buttons, same set as `ZnButton`. |
| `arrowScheme` | `'primary' \| 'success' \| 'warning' \| 'info' \| 'error' \| 'neutral' \| 'default'` | `'default'` | Color scheme used by the arrows only. |
| `arrowColor` | `string` | `''` | Custom seed color for the arrows; wins over `arrowScheme`. |
| `indicators` | `boolean` | `true` | Shows the bottom indicator. Hidden automatically when there is only one page. |
| `indicatorVariant` | `'dots' \| 'lines'` | `'dots'` | `dots` draws points (the active one becomes a pill); `lines` draws equal-size bars. |
| `autoplay` | `boolean` | `false` | Advances automatically every `interval`. |
| `interval` | `number` | `5000` | Autoplay period in milliseconds (minimum 1000). |
| `startPage` | `number` | `0` | Initial page, zero-based. Changing it navigates to that page. |
| `ariaLabel` | `string` | `'Carousel'` | Accessible name of the slide region. |
| `labels` | `object` | `{ previous: 'Previous slide', next: 'Next slide', slide: 'Go to slide' }` | Accessible labels for arrows and indicators. Translate them per app. |
| `scheme` | `'primary' \| 'success' \| 'warning' \| 'info' \| 'error' \| 'neutral' \| 'default'` | `'default'` | MD3 color scheme inherited by the slides. |
| `color` | `string` | `''` | Custom seed color for the scheme; wins over `scheme`. |

## Arrow placement and variants

By default the arrows sit outside the slides: the swiper reserves the width of the arrow plus a small gap on each side, so no card is covered. Use `arrow-placement="overlay"` when the arrows must float over the content and no margin is wanted.

```vue
<ZnSwiper arrow-placement="overlay" arrow-variant="tonal" arrow-scheme="primary" :per-view="2">
  <ZnCard v-for="card in cards" :key="card.title" :title="card.title" />
</ZnSwiper>
```

`arrow-variant` accepts `filled`, `tonal`, `elevated`, `outlined` and `text`, and `arrow-scheme`/`arrow-color` apply the usual `ZnButton` color scheme to the arrows.

## Events and methods

| API | Description |
|---|---|
| `@change="page => …"` | Fired with the new page index whenever navigation, scrolling or autoplay changes it. |
| `next()` / `prev()` | Exposed methods (template ref) to move one page. |
| `goTo(page)` | Exposed method to jump to a page; values are clamped to the valid range. |
| `page`, `pageCount`, `slideCount` | Exposed refs for the current page, number of pages and number of slides. |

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

  <button type="button" @click="swiper.prev()">Back</button>
  <button type="button" @click="swiper.next()">Forward</button>
</template>
```

## Behavior and accessibility

- Slides scroll with native overflow + scroll-snap, so touch dragging works without extra code; the indicator follows the scroll position.
- Autoplay pauses while the pointer is over the swiper, while focus is inside it, and when the browser tab is hidden.
- The slide region is focusable: ←/→ move one page, Home/End go to the first/last page. Arrows and indicators are buttons with accessible labels.
- When the user prefers reduced motion, page changes are instant and indicator transitions are disabled.
- Colors come from the app's MD3 tokens (`--md-primary`, `--md-on-surface-variant`, `--md-outline`); the swiper needs no palette of its own and follows light/dark themes and scoped schemes.

## Examples

See the Kitchensink page `/swiper` for a single-card swiper with autoplay, a `perView` dashlet carousel with line indicators, a controls demo using the exposed methods, and a carousel that switches `arrow-placement` live (default outside margin vs `overlay` without margin).
