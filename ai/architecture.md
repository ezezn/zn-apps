# Architecture

## What this repo is

Monorepo of independent Vue 3 + Vite PWAs sharing a Material Design 3 design system, deployed to GitHub Pages under `/zn-apps/`.

```
zn-apps/
├── index.html, sw.js            # landing portal + its service worker
├── package.json                 # npm workspaces + orchestration scripts
├── vitest.config.js             # Vitest projects (root orchestration)
├── ai/                          # AI context (this folder)
├── doc/{en,es}/                 # user docs: architecture & guidelines
├── shared/                      # independently built libraries (own package.json / vite.config / vitest.config)
│   ├── ui-core/                 # design system, tokens, Zn* components, icons
│   ├── settings-core/           # deep JSON settings proxy (no Vue, no DOM)
│   ├── ui-about/                # ZnAbout, metadata helpers (composes ui-core)
│   ├── pwa-integration/         # PWA state, theme sync, install/update popups
│   ├── ui-data-core/            # schema contract + JSON helpers (no Vue)
│   ├── ui-data-form/            # schema-driven form (ZnDataForm)
│   ├── ui-data-view/            # read-only presentation (ZnDataView)
│   ├── ui-data-editor/          # view + per-field dialog editing (ZnDataEditor)
│   ├── ui-data-grid/            # paginated data table (ZnDataGrid)
│   ├── ui-data-richtext/        # Markdown-backed rich text editor/view
│   ├── ui-calendar/             # MD3 calendars: month/week/day, single/range, events
│   ├── ui-data-charts/          # declarative SVG charts (bars/lines/areas/pie/donut)
│   ├── ui-data-dashlet/         # dashboard KPI cards (composes ui-core ZnCard/ZnIcon)
│   ├── ui-swiper/               # content swiper/carousel (composes ui-core)
│   ├── ui-media/                # image viewer (zoom/pan/fullscreen) + image cropper (composes ui-core + ui-swiper)
│   └── ui-file/                 # file picker/list, drag & drop, thumbnails (composes ui-core)
├── zound-box/                   # product PWA (single screen, no router)
├── daily-task-report/           # product PWA (master-slave, Pinia + Dexie)
├── finanzes/                    # product PWA (Pinia + Dexie + Web Worker, split i18n messages)
├── zhell/                       # product PWA (data-defined collections, Pinia + Dexie, per-collection DBs)
└── kitchensink/                 # showroom, icon catalog, blueprint for new apps
```

Each project also holds `ai/` (agent context, English) and `doc/{en,es}/` (user docs, bilingual).

## Stack

| Layer | Tech |
|---|---|
| UI | Vue 3.5, Composition API, `<script setup>` |
| Build | Vite 6, per-project config |
| Packages | npm workspaces (Node ≥ 20, recommended 24) |
| Design system | Material Design 3 tokens (`--md-*`) + `Zn*` components |
| PWA | `vite-plugin-pwa` (one manifest + service worker per app) |
| Tests | Vitest + `@vue/test-utils` + happy-dom, modular `projects` config |
| Routing | `vue-router` 4, only for multi-screen apps |
| App state / local data | Pinia per app + Dexie (IndexedDB) when the app owns user data (`daily-task-report`) |
| Fonts | Roboto 400/500 via `@fontsource/roboto` (shipped by `ui-core`) |
| i18n | `vue-i18n`, `en` + `es` in every app |
| CI/CD | GitHub Actions → GitHub Pages on push to `main` |

## Non-negotiable principles

1. **App independence** — own `package.json`, `vite.config.js`, `index.html`, service worker, deployed at `/zn-apps/<app>/`. Never share state (Pinia or other) across apps.
2. **Libraries build independently and reuse instead of duplicating** — each `shared/*` builds as an ES module on its own. Sealing functionality is fine, but a library must not reimplement UI that already exists in a lower-level library: visual components compose `ui-core` (`ZnCard`, `ZnIcon`, `ZnButton`…) and data components may also compose `ui-data-core`. Edges are one-way and acyclic: a library never imports a library that imports it, and never imports an app. Every edge is declared in the library's `package.json` (`dependencies`) and in `vite.config.js` (`build.rollupOptions.external`). Current edges: `ui-about → ui-core`, `ui-calendar → ui-core`, `ui-data-form/view/editor → ui-core + ui-data-core`, `ui-data-editor → ui-data-form + ui-data-view`, `ui-data-grid → ui-core + ui-data-core + ui-data-form + ui-data-view`, `ui-data-richtext → ui-core`, `ui-data-dashlet → ui-core`, `ui-swiper → ui-core`, `ui-media → ui-core + ui-swiper`, `ui-file → ui-core`, `ui-data-form/view → ui-file` (via their file fields), `ui-data-charts` → no shared library (Vue only, reads `--md-*` tokens from CSS). Apps compose libraries; libraries never import apps.
3. **MD3 is centralized** — tokens and theme switching live only in `ui-core`. Theme toggling happens exclusively through `<ZnApp mode="light|dark|system">`, which writes `zn-theme-light`/`zn-theme-dark` on `<body>`.
4. **Icon chunks are generated, never bundled whole** — each project declares `icon-profile.json` (`scanned` + `manual`); `ZnIcon` lazily fetches `<BASE_URL>icons/sprite-<family>.svg`.
5. **i18n everywhere** — every app ships `en` and `es` messages. Initial locale: `settings.i18n.locale` → base of `navigator.language` → `en`. Each app uses its own `settings-core` namespace.
6. **Verification is scoped** — narrowest useful test/build for the change; full suite + `build:all` for cross-project or release-level work. Markdown-only changes: no tests, no builds. CI always runs the full suite and production build.

## i18n messages in large apps

Small apps may keep one `src/i18n.js`. When an app grows past a few screens, split the messages into `src/i18n/messages/` with **one module per page/section plus a shared `common.js`**, and compose them from `src/i18n/index.js` with a shallow per-locale merge. Each module owns its top-level namespaces (`home`, `accounts`, `transactions`, …), so sections never overwrite each other; `common`, `errors`, `types`, `frequencies` and chart labels live in `common.js`. `finanzes/` is the reference implementation (`common`, `shell`, `users`, `home`, `transactions`, `accounts`, `scheduled`, `settings`). Keep both locales in the same module so a section is translated in one place.

## Empty states and missing prerequisites

An empty section never shows a bare text line: it shows an icon, a one-line message and a button that creates what is missing (or opens the section that can). `finanzes/src/components/EmptyState.vue` is the reference; `ZnDataGrid` already renders its own icon/message empty state.

When a form depends on an entity that does not exist yet — the classic case is an account select before the first account — disable the control, explain what is missing in the field `description`/dialog alert, and offer the creation shortcut. Do not render an enabled empty select.

## Dynamic color (MD3)

`ui-core` generates a complete MD3 scheme from one seed: tonal palette → `primary`, `on-*`, surfaces and elevation containers, outline, plus the semantic `error`/`success`/`warning`/`info` roles. Foreground/background pairs are forced to WCAG AA contrast, so a scheme can be applied without picking text colors by hand.

- Primitives: `createColorScheme(seed, { mode })` → role map, `colorSchemeVars(seed, { mode, decoration })` → `--md-*` custom properties, `contrastRatio(a, b)`, `ensureContrast(fg, bg, min = 4.5)`, `parseColor(value)`.
- Root theme: `<ZnApp color="#00695C">` (custom primary) or `<ZnApp scheme="success">`; `schemes` customizes the semantic seeds for the whole app.
- Scoped scheme: `ZnScheme`, `ZnCard`, `ZnBox`, `ZnRow`, `ZnSection`, `ZnScreen`, `ZnButton`, `ZnChip` and `ZnSwitch` accept `scheme` (`primary|success|warning|info|error|neutral`) or `color` (custom hex). The component publishes the generated variables on its root, so every descendant inherits the scheme through CSS cascade. `ZnScheme` also tints its surface.
- Rule: no component or app hardcodes a literal background/text pair. Use `--md-*` tokens or a `scheme`/`color`; only `ZnApp` may declare global `--md-*` values.
- `ZnColorInput` (input group) is the MD3 color field: native color well + validated hexadecimal, used by `FieldTypes.COLOR` in `ui-data-form`/`ui-data-view`.
- Kitchensink: `/cards` section 5 shows scoped schemes and a custom seed; `/colors` shows the default light/dark token tables, the semantic schemes and a live custom-seed picker.

## ui-data field contract

The `ui-data-*` family shares one schema and one JSON `value`, so an app can switch between form, view and editor without transforming data.

- Any capability added to a field (prop, state, variant, size, adornment, layout, `span`, chips) must land in **form + view + editor** in the same change.
- A new `FieldTypes` value requires: declaration/formatting in `ui-data-core`, input in `ZnDataField`, read-only rendering in `ZnDataViewField`, and verification of the `ZnDataEditorField` dialog (trigger = view, dialog = form).
- Layout: `field.span` (1..section columns) applies in all three renderers.
- Every new type/feature needs a Kitchensink demo covering form, view and editor.

`ui-data-grid` reuses the same contract per row: `column.type` is a `FieldTypes` value, cells render with `ZnDataViewField` and editable cells use `ZnDataField` inside one dialog. Its own state (`useDataGrid`) is independent of the `schema`/`value` pair.

Details: [`../shared/ui-data-core/ai/README.md`](../shared/ui-data-core/ai/README.md).

## ui-calendar contract

`@zn-apps/ui-data-charts` renders charts from a `data` array plus a `config` that maps categories/values, defines series (extracted from a column or one column per series), axes and colors. `ZnChart` is the only entry point apps need; cartesian and circular renderers are exported for custom compositions. Details: [`../shared/ui-data-charts/ai/README.md`](../shared/ui-data-charts/ai/README.md).

`@zn-apps/ui-media` holds the image components: `ZnImageViewer` (array + start index, swiper pages, zoom, pan, fullscreen) and `ZnImageCropper` (cover-fit frame, pan/zoom, `rect`/`rounded`/`circle` shape, canvas export). Details: [`../shared/ui-media/ai/README.md`](../shared/ui-media/ai/README.md).

`@zn-apps/ui-swiper` is the content swiper: `ZnSwiper` takes the direct children of its default slot as slides, scrolls them with native scroll-snap and pages them by `perView`. Props cover indicators (`dots`/`lines`), side arrows, autoplay (paused on hover/focus/hidden tab), `startPage` and `scheme`/`color`; it emits `change` and exposes `next()`, `prev()`, `goTo()`. Details: [`../shared/ui-swiper/ai/README.md`](../shared/ui-swiper/ai/README.md).

`@zn-apps/ui-calendar` is the only calendar source: `ZnCalendar` (`typeView` = month/week/day) plus the exported month/week/day views and date helpers. Values are local ISO strings — `YYYY-MM-DD` for a single day, `{ start, end }` for a range — and events are `{ id?, title, start, end?, color? }` (a date-time `start` is timed, a date-only one is all-day). No i18n dependency: dates come from `Intl` and UI captions from the `labels` prop. Details: [`../shared/ui-calendar/ai/README.md`](../shared/ui-calendar/ai/README.md).

## Master-slave navigation pattern

`ZnMasterSlaveLayout` owns the responsive shell; apps only bind `viewKey` and fill `#master` + default slots. The same rule serves every app, so navigation behavior is fixed once in `ui-core` instead of per app.

| Viewport / state | Initial focus | Navigation |
|---|---|---|
| Desktop (≥ `breakpoint`, 768) | master + slave side by side | docked column, MD3 standard drawer styling |
| Mobile, navigation-first (`viewKey` null at mount, or empty default slot) | master full screen | selecting a link focuses the slave |
| Mobile, content-first (`viewKey` set and slot already rendered, or after a route change) | slave full screen | hamburger in `ZnScreen` opens `ZnDrawer` (modal) |

An empty default slot never takes the focus: apps mount with `router.isReady()` so the initial route is already rendered on the first paint, and the layout still falls back to the master while the router resolves. The breakpoint is resolved in `setup` (before the first render), so the layout starts with its real desktop/mobile classes and needs no `@media` fallback — a fallback that hid the content pane on mobile would leave the app blank. Apps with a default route should also add a catch-all redirect so any entry URL lands on that page. A route change on mobile puts the slave in focus and closes the drawer. `ZnScreen` reads the injected `screenNavigationKey` state, so apps never wire the drawer, breakpoint or back/menu button themselves. `ZnDrawer` is the shared MD3 drawer (`modal` with scrim + focus trap, `standard` docked) for any overlay navigation.

## Zhell document attribute model

Zhell decouples document attributes from the `ui-data-*` field implementations. Attribute types live in `zhell/src/config/attribute-types.json` and `zhell/src/helpers/attributeTypes.js`; each type declares default `behavior`, `validation`, `visualization` and `default` settings plus the backing `ui-data-core` field type. Supported types: `single-line-text`, `multi-line-text`, `single-option`, `multi-option`, `date`, `currency`, `number`, `email`, `url`, `phone`, `color`, `document-picker`. `attributeToSchemaField` merges per-attribute overrides with the type defaults into a `ui-data-core` schema field, so lists, views and editors can override behavior/visualization later without changing the data model. `color` is stored as a hex string, `currency` as `{ amount, currency }`, `date` as ISO date/time, and options come from inline values or a configured list. Details: [`../zhell/ai/README.md`](../zhell/ai/README.md).

## Where decisions live

| Decision | Recorded in |
|---|---|
| Global architecture / contracts | `ai/architecture.md` (this file) + `doc/{en,es}/architecture.md` |
| App archetype and overrides | `ai/app-types.md` + `<app>/ai/README.md` |
| Library API and behavior | `<library>/ai/README.md` |
| User-facing behavior and usage | `<project>/doc/{en,es}/README.md` |

## Related

- [`../shared/ui-core/ai/README.md`](../shared/ui-core/ai/README.md) — components, tokens, icons.
- [`workflow.md`](./workflow.md) — commands, PWA checklist, CI.
- [`app-types.md`](./app-types.md) — archetypes and override matrix.
