# Architecture

## Overview

`zn-apps` is a monorepo of independent Vue 3 PWAs sharing one Material Design 3 design system. Each app is an autonomous SPA with its own manifest, service worker, dependencies and deployment subpath; the `shared/` folder holds isolated libraries that apps compose.

## Stack

| Layer | Technology |
|---|---|
| UI framework | Vue 3.5, Composition API, `<script setup>` |
| Build tool | Vite 6, one config per project |
| Packages | npm workspaces (Node ≥ 20) |
| Design system | Material Design 3 tokens (`--md-*`) + `Zn*` components |
| PWA | `vite-plugin-pwa` (manifest + service worker per app) |
| Testing | Vitest + `@vue/test-utils` + happy-dom, modular `projects` config |
| Routing | `vue-router` 4, only for multi-screen apps |
| Typography | Roboto 400/500 (`@fontsource/roboto`, shipped by `ui-core`) |
| i18n | `vue-i18n`, English and Spanish in every app |
| CI/CD | GitHub Actions → GitHub Pages |

## Repository layout

```
zn-apps/
├── index.html, sw.js            landing portal and its service worker
├── package.json                 workspaces + orchestration scripts
├── vitest.config.js             central Vitest projects
├── doc/{en,es}/                 this documentation
├── ai/                          AI agent context
├── shared/                      independently built libraries
│   ├── ui-core/                 design system, tokens, components, icons
│   ├── settings-core/           deep settings proxy
│   ├── ui-about/                About panel (composes ui-core)
│   ├── pwa-integration/         PWA state, theme sync, install/update popups
│   ├── ui-data-core/            schema contract + JSON helpers
│   ├── ui-data-form/            schema-driven form
│   ├── ui-data-view/            read-only presentation
│   ├── ui-data-editor/          view + per-field dialog editing
│   ├── ui-data-grid/            paginated data table
│   ├── ui-data-richtext/        Markdown-backed rich text
│   ├── ui-calendar/             MD3 calendars: month/week/day, ranges, events
│   ├── ui-data-dashlet/         dashboard KPI cards (composes ui-core)
│   ├── ui-data-charts/          declarative SVG charts: bars, lines, areas, pie, donut
│   ├── ui-swiper/               content swiper/carousel (composes ui-core)
│   ├── ui-media/                image viewer (zoom/pan/fullscreen) + image cropper (composes ui-core + ui-swiper)
│   └── ui-file/                 file picker/list, drag & drop, thumbnails (composes ui-core)
├── zound-box/                   product PWA (single screen)
├── daily-task-report/           product PWA (master-slave, Pinia + Dexie)
├── finanzes/                    product PWA (Pinia + Dexie + Web Worker)
├── zhell/                       product PWA (data-defined collections, Pinia + Dexie)
└── kitchensink/                 showroom, icon catalog, blueprint
```

Every project also holds `ai/` (agent context) and `doc/{en,es}/` (user manual).

## Principles

### 1. Applications are fully independent
Each app owns `package.json`, `vite.config.js`, `index.html`, service worker and `dist/`. **Never share state between apps** (no cross-app Pinia). Deployment subpaths are `/zn-apps/<app>/`.

### 2. Shared libraries build independently and reuse, not duplicate
Each `shared/*` library has its own manifest, Vite library build and tests. A library seals its own functionality but must not reimplement UI that a lower-level library already provides: visual components compose `ui-core` (`ZnCard`, `ZnIcon`, `ZnButton`…), and data components may also compose `ui-data-core`. Dependencies are one-way and acyclic — a library never imports a library that imports it, and never imports an app — and every edge is declared in its `package.json` and `vite.config.js` `external`. Current edges: `ui-about → ui-core`, `ui-calendar → ui-core`, the `ui-data-*` family over `ui-core` and `ui-data-core`, `ui-data-editor → ui-data-form + ui-data-view`, `ui-data-grid → ui-core + ui-data-core + ui-data-form + ui-data-view`, `ui-data-richtext → ui-core`, `ui-data-dashlet → ui-core`, `ui-swiper → ui-core`, `ui-media → ui-core + ui-swiper`, `ui-file → ui-core`, `ui-data-form/view → ui-file` (their file fields); `ui-data-charts` imports no other shared library (Vue only) and styles itself with the `--md-*` variables. Infrastructure libraries (`settings-core`, `ui-data-core`) depend on neither Vue nor the DOM.

### 3. Material Design 3, centralized
Tokens live in `shared/ui-core/src/assets/css/global.css`. Theme switching happens only through `<ZnApp mode="light|dark|system">`, which applies `zn-theme-light`/`zn-theme-dark` to `<body>`.

### 4. Generated icon chunks
Icons come from per-project SVG sprites built from `icon-profile.json`; `ZnIcon` loads one family sprite on demand. The full glyph collection is never shipped.

### 5. Internationalization
Every app ships `en` and `es` messages. Initial locale: `settings.i18n.locale` → base language of `navigator.language` (`es-MX` → `es`) → `en`. Own `settings-core` namespace per app.

Large apps split the messages instead of keeping one `i18n.js`: `src/i18n/messages/` holds one module per page/section plus a shared `common.js`, and `src/i18n/index.js` merges them per locale. Each module owns its top-level namespace, so sections never overwrite each other and both translations of a section live together. `finanzes/` follows this layout (`common`, `shell`, `users`, `home`, `transactions`, `accounts`, `scheduled`, `settings`).

### 6. Shared data-field contract
`ui-data-form`, `ui-data-view` and `ui-data-editor` share one schema and one JSON value. Any field capability must exist in all three renderers in the same change; a new field type requires an implementation in `ZnDataField`, `ZnDataViewField` and the editor dialog.

### 7. Scoped verification
Verify with the narrowest useful command for the change; full suite and `build:all` are for cross-project or release-level work. Markdown-only changes skip tests and builds. CI keeps full validation.

### 8. Dynamic color
A full Material 3 scheme is generated from one seed: tonal palette → `primary`, `on-*`, surfaces and elevation containers, outline, plus the semantic `success`/`warning`/`info`/`error` roles. Foreground/background pairs are forced to WCAG AA contrast.

- Root theme: `<ZnApp mode="light|dark|system" color="#00695C">` (custom seed) or `scheme="success"`; `schemes` overrides the semantic seeds for the whole app.
- Scoped theme: `ZnScheme`, `ZnCard`, `ZnBox`, `ZnRow`, `ZnSection`, `ZnScreen`, `ZnButton`, `ZnChip` and `ZnSwitch` accept `scheme` (`primary|success|warning|info|error|neutral`) or `color` (hex). The variables are published on the component root and inherited by every descendant through the CSS cascade, so a whole card, section or page can switch scheme without passing props down.
- Rule: never hardcode a literal background/text pair. Use `--md-*` tokens or a `scheme`/`color`; only `ZnApp` declares global `--md-*` values.
- `ZnColorInput` is the MD3 color field (native color well + validated hex) and backs `FieldTypes.COLOR`.

Kitchensink shows it in `/cards` (section 5) and `/colors` (default light/dark token tables, semantic schemes and a live custom-seed picker).

## Master-slave navigation

Apps with several screens use `ZnMasterSlaveLayout`. It owns the responsive shell, so every app gets the same navigation behavior without extra code:

| Viewport / state | What the user sees |
|---|---|
| Desktop (≥ breakpoint) | Navigation docked beside the active page |
| Mobile, app starts without a selected route | Navigation takes the screen first; choosing a link shows the page |
| Mobile, app starts on a page (or the route changes) | The page keeps the focus and a hamburger in its header opens the navigation as a modal drawer |

When no page has been rendered yet (for example, while the router is still resolving the initial URL), the layout keeps the navigation visible instead of focusing an empty screen. Mount the app after `router.isReady()` so the first frame already shows the current page.

The drawer is `ZnDrawer`, the MD3 navigation drawer of `ui-core`: modal variant with scrim, focus trap, Escape/scrim dismissal and focus restore, plus a docked `standard` variant. Apps only bind the route to `viewKey` and provide the navigation and content slots; they never implement the drawer, the breakpoint or a back button.

## Zhell document attributes

Zhell separates document attribute types from the `ui-data-*` field implementations. Types are configured in `zhell/src/config/attribute-types.json` with default behavior, validation, visualization and default values, plus the backing `ui-data-core` field type. The supported types are single line text, multi line text, single option, multi option, date, currency, number, email, url, phone, color and document picker. Each attribute in a document type can override those defaults; `attributeToSchemaField` merges overrides into a `ui-data-core` schema field so lists, views and editors can present attributes differently without changing stored data. Color is stored as a hex string, currency as `{ amount, currency }`, dates as ISO date/time strings, and options can be entered inline or come from a configured list.

## Related

- [Getting started](./getting-started.md) · [App types](./app-types.md) · [Conventions](./conventions.md)
- [ui-core manual](../../shared/ui-core/doc/en/README.md) · [ui-data-core manual](../../shared/ui-data-core/doc/en/README.md)
