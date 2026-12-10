# Kitchensink — AI context

Three roles: component showroom, full Material icon catalog, and the canonical blueprint for new apps.
Location: `kitchensink/`, base `/zn-apps/kitchensink/`.

## Architecture

| Aspect | Implementation |
|---|---|
| Router | `createRouter` + `createWebHistory()`; each demo has its own URL (deep link) |
| Layout | `ZnMasterSlaveLayout`: `#master` = grouped nav (`src/data/nav-groups.js`), default = `<router-view>`; mobile starts content-first, so the nav opens from the `ZnScreen` hamburger in a ui-core drawer |
| Icon profile | `manual` holds the full catalog (~2122 names) so every glyph is browsable |
| About | `ZnAbout` on `/about` with `package.json` metadata |
| Settings | `createSettings` demo on `/settings` |
| Data | `/data/*` share one schema/value across form, view and editor (`src/data/data-demo.js`); its `assets` section demos `file` fields (list and grid with optional download) and view/editor add isolated file demos; `/data/grid` shows the table with integrated and separated filter/pagination pieces, a grid whose cells use the `FieldTypes` renderers (text, email, select, number, date, multi-select, list, color, richtext, `switch` with `true-text`/`false-text` and `file`, shown first so they are visible without horizontal scrolling), a file-cell grid (list, grid, `downloadable`) and the card view with per-field labels |
| Colors | `/colors` (`src/views/ColorsPage.vue` + `src/components/ColorTokenTable.vue`): default scheme token tables in light/dark, semantic schemes (`success`, `warning`, `info`, `error`) and a live custom-seed picker using `ZnColorInput` |
| Calendar | `/calendar/*` demo month, range, week and day views with shared events (`src/data/calendar-demo.js`) |
| Charts | `/data/charts` gallery of `ui-data-charts` (live toggles + `ZnChartShape` gallery) and `/data/charts-data` printing each example's `data`/`config`; payloads live in `src/data/charts-demo.js` (`chartExamples`, `shapeExamples`) |
| Avatars | `/avatar` (`src/views/AvatarPage.vue`): `ZnAvatar` shapes (`circular`/`rounded`/`square`) and sizes, `src` as URL or base64, `#fallback` slot, `AVATAR_PRESETS` chips with `<input type="file">` + `downscaleImageFile()` (size, bytes and type of the result) and a demo user list. The chosen result can be saved as the catalog profile avatar |
| Profile | `src/composables/useProfile.js`: reactive `{ name, avatar }` persisted in `settings.user` (namespace `kitchensink`), shared by the drawer card in `App.vue` (avatar + name, links to `/settings`) and `SettingsPage.vue` (name input + avatar file picker with `downscaleImageFile(file, { size: 'medium' })`) |
| Lists | `/lists` (`src/views/ListsPage.vue`): `ZnList`/`ZnListItem` one-line, two-line (avatar), states (`selected`, `disabled`, `clickable` + click log, `checkbox`), `#action` buttons, `divided` + `lines=3`, and two `ZnSelect`s with enriched options (`avatar`/`supportingText` and `icon`/`trailingText`) |
| Media | `/media/viewer` (`src/views/media/ImageViewerPage.vue`): `ZnImageViewer` with `v-model:index`, swiper paging, live index/zoom chips, a single image with fullscreen and `goTo()` from outside buttons; `/media/cropper` (`src/views/media/ImageCropperPage.vue`): square crop with `v-model:shape` and live result (size, type, shape), 16:9 rounded preset with `output-width`, circular avatar crop fed by a file input with `:show-actions="false"`, and the emitted object as JSON. Sample images: `src/data/media-demo.js` (SVG data URLs) |
| Swiper | `/swiper` gallery of `ui-swiper`: slides are the direct children of the default slot; sections cover autoplay, `perView` carousel with line indicators, arrows off, manual `next/prev/goTo`, and a live `arrowPlacement` (`outside` default margin vs `overlay` without margin) + `arrowVariant` pickers |
| i18n | shell/nav/theme/install popup translated; static strings inside demo views are still Spanish and must be migrated (remove this note once done) |

## Routes (`src/router/index.js`)

- ui-core: `/buttons`, `/cards`, `/colors`, `/switches`, `/inputs` (+ `/inputs/text`, `multiline`, `email`, `phone`, `number`, `date`, `time`, `datetime`, `select`, `chip`, `range`, `date-range`, `time-range`, `datetime-range`), `/dialogs`, `/tabs`, `/layout`, `/sections`, `/screen`, `/navigation-layout`, `/icons`, `/avatar`, `/lists`, `/legacy`
- ui-data: `/data/core`, `/data/form`, `/data/view`, `/data/editor`, `/data/grid`, `/data/richtext`, `/data/charts`, `/data/charts-data`, `/data/dashlets`, `/data/dashlets-data`
- ui-calendar: `/calendar/month`, `/calendar/range`, `/calendar/week`, `/calendar/day`
- ui-swiper: `/swiper` (autoplay card swiper, `perView` dashlet carousel with line indicators, manual controls via exposed methods, outside arrows with switchable variant)
- ui-media: `/media/viewer` (viewer gallery with start index and single-image fullscreen), `/media/cropper` (square shape selector, 16:9 rounded preset, circular avatar crop from a file)
- ui-about: `/about`; settings-core: `/settings`; pwa-integration: `/pwa/color-scheme`, `/pwa/bar-styling`, `/pwa/install`
- `/` redirects to `/buttons`

Adding a demo requires: a view under `src/views/`, a `routes` entry, a `navGroups` item (with `nav.*` i18n key in `src/i18n.js` `en`/`es` and the map in `App.vue`), and an entry in `src/data/demo-views.js` when `DemoView` is used.

## DTOs

```ts
interface DemoViewSection { title: string; content: string }
interface DemoView { key: string; title: string; subtitle: string; sections: DemoViewSection[] } // src/data/demo-views.js
interface IconProfile { scanned: string[]; manual: string[] } // icon-profile.json
```

## Icon pipeline here

`icon-profile.json` (`scanned` + `manual` ≈ 2122) + icons used by shared libraries → five family sprites in `public/icons/` (`filled`, `outlined`, `round`, `sharp`, `two-tone`) → `ZnIcon` loads a family on demand via `loadIconFamily()`.

```bash
npm run scan:icons
npm run generate:icons
```

## Blueprint for a new app

1. Layout: `public/` (`favicon.svg`, `pwa-icon.svg`, `pwa-icon-192.png`, `pwa-icon-512.png`), `src/{main.js,App.vue,views/}`, `index.html`, `package.json`, `vite.config.js`, `vitest.config.js`, `icon-profile.json` (`{"scanned":[],"manual":[]}`), plus `ai/README.md` and `doc/{en,es}/README.md`.
2. `package.json`: `@zn-apps/ui-core`, optionally `@zn-apps/ui-about` / `pwa-integration` / `settings-core` / `ui-data-*`, `vue`, and `vue-router` for multi-screen.
3. `vite.config.js`: `base: '/zn-apps/<app>/'`, `VitePWA({ registerType: 'prompt', manifest: {...} })` with both PNGs (`any maskable`), `changelogPlugin({ root: __dirname })`, alias `@zn-apps/pwa-integration` to its source.
4. `src/main.js`: i18n (`en`/`es`), own settings namespace, `initPwaInstallListener()`, `initPwaUpdateListener()`, `initPwaThemeSync()`.
5. `src/App.vue`: `<ZnApp>` wrapping `ZnMasterSlaveLayout`/`ZnScreen`, with both PWA popups as direct children of `ZnApp`.
6. Register the workspace in the root `package.json`, add icon scan/generate targets, add the build to `build:production` (see [`../../ai/app-types.md`](../../ai/app-types.md)).
7. Verify with `npm run test:<app>` and `npm run build:<app>`.

## Tests

`src/__tests__/router.spec.js` (route/nav integrity; six-chart `/data/charts` gallery with 12 shapes and the 18 payloads of `/data/charts-data`; dashlet gallery with 6 shapes and 12 payloads of `/data/dashlets-data`) → `npm run test:kitchensink`.
