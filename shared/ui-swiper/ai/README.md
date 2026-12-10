# @zn-apps/ui-swiper — AI context

MD3 content swiper/carousel. `ZnSwiper` turns the **direct children of its default slot** into slides and scrolls them natively (touch drag works without JS). Location: `shared/ui-swiper/`.
Composes `@zn-apps/ui-core` (`ZnButton` + `ZnIcon` for the side arrows, `useSchemeStyle` for `scheme`/`color`); the dependency is declared in `package.json` and externalized in `vite.config.js`.

## Props

| Prop | Type | Default | Behavior |
|---|---|---|---|
| `perView` | `number` | `1` | Slides visible at once; `1` = one slide per page, `>1` = carousel. Rounded down, min 1. |
| `gap` | `number` | `16` | Gap in px between slides. |
| `arrows` | `boolean` | `true` | Side arrow buttons; the one pointing past an edge is not rendered. |
| `arrowPlacement` | `'outside' \| 'overlay'` | `'outside'` | `outside` pads the viewport by `--zn-swiper-arrow-size` (40px) + 4px per side so arrows never cover the content; `overlay` removes that margin and floats the arrows over the slides. |
| `arrowVariant` | `'filled' \| 'tonal' \| 'elevated' \| 'outlined' \| 'text'` | `'elevated'` | Forwarded to both `ZnButton` arrows. |
| `arrowScheme` / `arrowColor` | `string` | `'default'` / `''` | `ZnButton` scheme contract for the arrows only. |
| `indicators` | `boolean` | `true` | Bottom indicator; hidden when there is a single page. |
| `indicatorVariant` | `'dots' \| 'lines'` | `'dots'` | Dot (active becomes a pill) or equal-size line bars. |
| `autoplay` | `boolean` | `false` | Advances a page every `interval`; wraps from the last page to the first. |
| `interval` | `number` | `5000` | Autoplay period in ms (minimum enforced: 1000). |
| `startPage` | `number` | `0` | Initial page (0-based), clamped. Also reactive. |
| `ariaLabel` | `string` | `'Carousel'` | Accessible name of the slide region. |
| `labels` | `object` | `{ previous, next, slide }` | Arrow and indicator accessible labels (`slide` is prefixed to the 1-based index). |
| `scheme` / `color` | `string` | `'default'` / `''` | MD3 scheme inherited by slides; same contract as `ZnCard`/`ZnSection`. |

Events: `change(page)` on every page change (also from autoplay/scroll). Exposed methods: `next()`, `prev()`, `goTo(page)`; exposed refs: `page`, `pageCount`, `slideCount`.

## Rules

1. **Slides are the direct children of the default slot.** Do not wrap them in an extra `<div>`: a single wrapper would become the only slide. Multi-root components and `<template v-for>` are fine — each root element is one slide.
2. Page = `perView` consecutive slides. `pageCount = ceil(slides / perView)`; `goTo` scrolls to the first slide of the page. Native snap points sit on every slide, so a touch drag may move a single slide without changing the page.
3. Track is the scroll container: `display: flex`, `overflow-x: auto`, `scroll-snap-type: x mandatory`, `scrollbar-width: none`. Slide sizing is the inline `--zn-swiper-slide-width` calc (JS builds it from `perView`/`gap`); only `flex-basis` is set on children, so a child's own `width` does not break the layout.
4. Colors come only from `--md-*` tokens: active indicator/arrow = `--md-primary`, inactive indicator = `--md-on-surface-variant`/`--md-outline` mixed with `transparent`. Never literal colors. Arrow colors come from `ZnButton` (`variant`/`scheme`/`color`), so the swiper adds no palette of its own.
4b. Arrow placement is a class on the root (`zn-swiper--arrows-{outside|overlay}`) and defaults to `outside`: `outside` only adds `padding-inline` to `.zn-swiper__viewport` and pins the arrows to `left/right: 0`; `overlay` drops the padding and insets the arrows by 8px. The padding is constant (both sides, whether or not the arrow is rendered) so pages never shift when arrows appear/disappear.
5. Autoplay pauses on hover, on focus inside, and when the tab is hidden (`visibilitychange`). A user-triggered autoplay must not ignore these signals.
6. Smooth scrolling is skipped when `prefers-reduced-motion: reduce` matches; indicator transitions are disabled too.
7. Keyboard on the track (`tabindex="0"`): ←/→ previous/next page, Home/End first/last. Arrows are `ZnButton` icon-only with `aria-label`; icons (`chevron_left`, `chevron_right`) are declared in `icon-profile.json` and merged into each app's sprite (`generate-icons.mjs` `SHARED_LIBRARIES`).
8. The track is `position: relative` on purpose: `offsetLeft` of slides must be relative to it for `scrollTo`.

## Tests

`src/components/__tests__/ZnSwiper.spec.js` → `npx vitest run --project ui-swiper` (registered in the root `vitest.config.js`). Covers slides from the slot, `perView` page count, indicator variants, arrow placement classes, `arrowVariant`, arrow edges, exposed navigation/clamping, keyboard, autoplay + hover pause + wrap, `startPage` and aria labels.
