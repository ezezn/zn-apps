# @zn-apps/ui-core — AI context

Design system (MD3) for every app: `Zn*` components, `--md-*` tokens, composables, helpers, icon chunks.
Location: `shared/ui-core/`. Published as `dist/ui-core.js` + `dist/ui-core.css`; apps consume `"@zn-apps/ui-core": "*"`.

## Rules

- Components live in `src/components/<group>/`, use the `Zn` prefix and MD3 tokens only.
- Import from the barrel `src/index.js` (exported name), never by file path.
- No `vue-router`, no Pinia, no app-specific logic inside the library.
- Any new or changed component, prop or state needs its spec in `src/components/__tests__/`.

## Groups (`src/components/`)

| Folder | Contents |
|---|---|
| `layout/` | `ZnApp`, `ZnScreen`, `ZnScrollArea`, `ZnMasterSlaveLayout`, `screenNavigation.js` |
| `navigation/` | `ZnTabs`, `ZnDrawer` |
| `containers/` | `ZnBox`, `ZnRow`, `ZnSection`, `ZnCard`, `ZnList`, `ZnListItem` |
| `controls/` | `ZnButton`, `ZnChip`, `ZnSwitch` |
| `input/` | `ZnSingleLineText`, `ZnMultilineText`, `ZnEmailInput`, `ZnPhoneInput`, `ZnNumberInput`, `ZnDateInput`, `ZnTimeInput`, `ZnDateTimeInput`, `ZnSelect`, `ZnRangeInput`, `ZnDateRangeInput`, `ZnTimeRangeInput`, `ZnDateTimeRangeInput`, `ZnColorInput`, plus `ZnFieldShell` (exported MD3 anatomy) and internal `ZnTemporalRange` |
| `dialogs/` | `ZnDialog`, `ZnDialogHost` |
| `media/` | `ZnIcon`, `ZnImage`, `ZnAvatar` |

## Theme & tokens

`ZnApp` is the only theme switch: `mode` = `system` (default) | `light` | `dark`; it writes `zn-theme-light`/`zn-theme-dark` on `<body>` and listens to `prefers-color-scheme` in system mode.

Key tokens (`src/assets/css/global.css`, `--md-*`, light / dark):

| Token | Light | Dark | Role |
|---|---|---|---|
| `primary` | `#6750A4` | `#D0BCFF` | main action |
| `on-primary` | `#FFFFFF` | `#381E72` | content on primary |
| `primary-container` | `#EADDFF` | `#4F378B` | emphasis container |
| `on-primary-container` | `#21005D` | `#EADDFF` | content on it |
| `background` | `#FEF7FF` | `#141218` | app background |
| `on-background` | `#1D1B20` | `#E6E1E5` | main text |
| `surface` | `#FEF7FF` | `#141218` | cards/screens |
| `surface-container-low` | `#F7F2FA` | `#1D1B20` | low elevation |
| `surface-container-highest` | `#E6E0E9` | `#36343B` | input fill |
| `surface-variant` | `#E7E0EC` | `#49454F` | card/switch idle |
| `on-surface-variant` | `#49454F` | `#CAC4D0` | secondary text/borders |
| `outline` | `#79747E` | `#938F99` | outlined borders |
| `error` | `#B3261E` | `#F2B8B5` | validation |
| `section-gap` | `24px` | `24px` | vertical section spacing |

Also available: `--md-secondary-container`, `--md-on-secondary-container` (selected chips/filters), `--md-success*`, `--md-warning*`, `--md-info*`, `--md-outline-variant`, `--md-surface-container-{low,high,highest}`.

### Dynamic color

`theme/colorScheme.js` generates a complete MD3 scheme from a seed (OKLab/OKLCH tonal palette, automatic foregrounds with WCAG AA contrast) and `theme/scheme.js` holds the variant seeds:

| Variant | Seed |
|---|---|
| `primary` | `#6750A4` |
| `success` | `#2E7D32` |
| `warning` | `#C77700` |
| `info` | `#0288D1` |
| `error` | `#B3261E` |
| `neutral` | `#79747E` |

Exports: `createColorScheme(seed, { mode })` → role map, `colorSchemeVars(seed, { mode, decoration })` → `--md-*` custom properties, `contrastRatio(a, b)`, `ensureContrast(fg, bg, min = 4.5)`, `parseColor(value)`, `SCHEME_VARIANTS`.

- `ZnApp` props `color` (custom primary seed), `scheme` (root variant) and `schemes` (`{ success, warning, info, error, primary }` overrides); it provides the seeds to descendants and writes global `--md-*` values.
- `ZnScheme` (`scheme`, `color`, `decoration`, `surface`, `tag`) publishes scoped variables and can tint its surface; `ZnCard`, `ZnBox`, `ZnRow`, `ZnSection`, `ZnScreen`, `ZnButton`, `ZnChip` and `ZnSwitch` accept `scheme`/`color` the same way. Descendants inherit through the CSS cascade (`useSchemeStyle`).
- `useThemeMode()` → reactive `mode` (`light`/`dark`) resolved from `<body>` classes and `prefers-color-scheme`.
- Never hardcode a foreground/background pair in a component; use tokens, `scheme` or `color`. `ZnColorInput` is the exception only for rendering the chosen color well.

## Layout components

- **ZnApp** — root wrapper; prop `mode`; slot `default`.
- **ZnScreen** — view shell with dynamic header elevation on scroll. Props `title`, `subtitle`, `menuLabel` (`Abrir navegación`). Slots `#icon`, `#title`, `#actions`, default (scroll area). On mobile, when the slave content has focus inside `ZnMasterSlaveLayout`, the header renders the hamburger that opens the layout drawer; inside the master itself the layout hides it. Header geometry is exposed as CSS variables on `.zn-screen` (see *Header alignment contract*).
- **ZnScrollArea** — accessible scroll container. Prop `label`; slot `default`.
- **ZnMasterSlaveLayout** — responsive master/detail. Props `viewKey` (bind `$route.fullPath`), `breakpoint` (768). Slots `#master`, default. Desktop: both panes side by side (navigation acts as an MD3 standard drawer); the master `ZnScreen` only overrides the header's horizontal padding variable, so its title shares the slave's baseline. Mobile drawer context uses the same variables (56px header). Mobile: one pane at a time and the navigation is an MD3 **modal drawer**; the initial state depends on the pattern — navigation-first (`viewKey` null, or a default slot that has not rendered yet because the router is still resolving) shows the master full screen, content-first (`viewKey` set **and** content already rendered, or after a route change) shows the page and leaves the master behind the hamburger. Honors `prefers-reduced-motion`.
- **ZnDrawer** — MD3 navigation drawer. Props `modelValue`, `variant` (`modal` default | `standard`), `side` (`start` | `end`), `width` (360px), `label`, `closeButton` (true), `closeLabel`, `closeOnEscape`, `closeOnScrim`. Slots `#header`, default. `modal` adds a scrim, traps Tab focus, locks body scroll, closes on Escape/scrim and restores focus on close; `standard` is docked, without scrim or focus trap. Events `update:modelValue`, `open`, `close`.
- **ZnSection** — grouped content, optional collapse + grid. Props `title`, `collapsible`, `expanded` (true), `columns` (0 → off, 1..10). Slot `default`; children can use `.zn-span-2`..`.zn-span-10`. Event `toggle(isOpen)`.
- **ZnList** — MD3 list container. Props `tag` (`ul`), `role` (`list`), `divided` (false), `condensed` (false, inherited by its items through `provide('znListCondensed')`). Slot `default` with `ZnListItem`s. Use `tag="div"` + `role="listbox"` for menus (this is how `ZnSelect` renders its options).
- **ZnListItem** — one list row. Props `label`, `supportingText` (second line), `leadingText` (short text, e.g. a date), `avatar` (URL/base64, 40px circular), `icon` (Material), `trailingText`, `checkbox` + `checked` (multi-select menus), `selected` (`secondary-container`), `disabled`, `clickable` (tabindex 0, Enter/Space, hover, `role="button"`), `tag` (`li`), `lines` (0 → auto: 1 or 2), `condensed` (undefined → inherits from `ZnList`, `false` disables it). Condensed rows: 40/56/72px and 32px avatar. Slots `#leading`, default (label), `#supporting`, `#trailing`, `#action` (never bubbles its click to the row). Heights: 56/72/88px.
- `ZnSelect` options accept the same anatomy: `{ value, label, disabled, avatar, icon, leadingText, supportingText, trailingText }`. The menu renders each option with `ZnListItem`, so users/accounts can show an avatar next to their name.
- **ZnTabs** — MD3 tabs. Props `tabs` (`{value,label,content?,icon?,badge?,disabled?}[]`), `modelValue`, `variant` (`primary`|`secondary`). Slot `#panel` (`{tab,index}`).

## Master-slave navigation contract

`ZnMasterSlaveLayout` provides `screenNavigationKey` (`isMobile`, `isSlaveVisible`, `isDrawerOpen`, `openDrawer`, `closeDrawer`, `goBack`); `ZnScreen` consumes it. Apps only bind `viewKey` and provide `#master` + default slots — they never wire the drawer, the hamburger or the breakpoint themselves. Mount the app after `router.isReady()` so the first mobile paint already has the page instead of an empty slot. `isMobile` is resolved in `setup` from `matchMedia`, so the first render already carries `zn-master-slave-layout--mobile`; there is no `@media` fallback, and the content pane is never hidden by CSS.

| Context | Desktop | Mobile navigation-first (`viewKey` null at mount, or empty default slot) | Mobile content-first (`viewKey` set and content rendered) |
|---|---|---|---|
| Master | sticky side column | full screen until a route exists | modal drawer, closed |
| Slave | beside the master | off-screen until a route exists | full screen |
| Header | no navigation button | — | hamburger → drawer |

## Window Controls Overlay (desktop PWA)

`useWindowControlsOverlay()` → `{ isSupported, isOverlayVisible, titlebarRect }`. It reads `navigator.windowControlsOverlay`, coalesces `geometrychange` with `requestAnimationFrame` and removes the listener on unmount; without the API (SSR, mobile, a regular tab) every value stays inert. The apps only need `display_override: ['window-controls-overlay', 'standalone']` in their manifest (`display: 'standalone'` stays as the fallback) and `theme_color`/`background_color` = `#FEF7FF` (the `--md-background` light token) so the native controls zone blends with the app.

Integration is automatic, no extra props:

- **Standalone `ZnScreen`** (no `ZnMasterSlaveLayout` around it) becomes the window title bar when the overlay is visible (`zn-screen--wco`): its header is fixed to `env(titlebar-area-x/y)` with `env(titlebar-area-width) × env(titlebar-area-height)`, the scroll area is offset by the titlebar height, and the title, subtitle and icon actions use the compact sizes (32px actions). This survives controls on the right (Windows/Linux) and on the left (macOS) because the env values delimit the free area.
- **`ZnMasterSlaveLayout`** cannot hand the whole titlebar to one pane, so it reserves the native controls as root padding (`env(titlebar-area-x)` on the left, the remainder on the right) and sets both pane headers to `env(titlebar-area-height)`. The master and slave titles stay aligned (same header geometry contract) and no pane content sits under the controls.
- Headers are drag regions (`-webkit-app-region: drag` / `app-region: drag`) and every interactive descendant is `no-drag`; add the global `.zn-no-drag` class to custom widgets that must stay clickable.
- Never draw minimize/maximize/close buttons: the OS owns them.

Manual check: install the PWA, then Chrome/Edge DevTools → Application → Manifest → **Window Controls Overlay** (toggle the overlay and resize the window).

## Header alignment contract

Every `ZnScreen` inside a shell (master pane, drawer, embedded screen) must share one header geometry, otherwise the titles of the panes sit on different baselines even when they look centered. `ZnScreen` owns the metrics as CSS variables on `.zn-screen`:

| Variable | Default | Compact (scrolled) / ≤600px |
|---|---|---|
| `--zn-screen-header-height` | `72px` | `64px` at ≤600px |
| `--zn-screen-header-padding-inline` | `24px` | `16px` |
| `--zn-screen-header-compact-height` | `60px` | `64px` at ≤600px |
| `--zn-screen-header-compact-padding-inline` | `16px` | `16px` |
| `--zn-screen-content-padding` | `24px` | `16px` at ≤600px |

Rule: an embedding context sets those variables on its own `.zn-screen` ancestor and **never** redeclares `height`, `min-height` or vertical `padding` of `.zn-screen__header` / `.zn-screen__header--scrolled`. Only colors, borders, shadows and `position` belong to the context. The master panel and the modal drawer already follow this rule; any new shell (split views, nested panels, app bars) must do the same so master and slave headings stay aligned at rest and while scrolling. Both headers should also use the same title/subtitle shape: the header centers the heading block, so a subtitle adds a line and moves the title up.

## Containers & controls

- **ZnAlert** — persistent inline alert/banner (not a transient snackbar). Props `modelValue` (v-model, default `true`), `variant` (`success`|`info`|`warning`|`error`), `size` (`small`|`medium`|`large`, default `medium`; controls padding, icon, close target, action height, radius and type scale), `dismissible` (`true`), `dismissLabel`. Slots default (message), `#icon`, `#actions`. The X emits `update:modelValue` with `false` and `dismiss`; warnings/errors use `role="alert"`, success/info use `role="status"`. Colors derive from `--md-primary`, `--md-error` or the success/warning accents with `color-mix`, with dark-theme overrides.
- **ZnScheme** — scoped color root. Props `scheme` (`primary|success|warning|info|error|neutral`), `color` (custom seed), `decoration` (`tint` default | `plain`), `surface`, `tag`. Publishes `--md-*` on its root; every descendant inherits.
- **ZnBox** — neutral container, variants `filled`|`elevated`|`outlined`; also `scheme`/`color`.
- **ZnRow** — flexbox container. Props `padding` (`16px`), `gap` (`12px`), `align`, `justify`, `direction` (`row`|`column`), `wrap`, `scheme`/`color`. Use it instead of duplicating `display: flex`.
- **ZnCard** — `title`, `variant` (`filled`|`elevated`|`outlined`), `image`, `imageVariant` (`header` scrim | `full`), `scheme`, `color`. `filled` uses `primary-container` when no scheme is set; elevated/outlined get a tinted surface. Slots `#title`, default.
- **ZnButton** — `variant` (`filled`|`tonal`|`elevated`|`outlined`|`text`), `disabled`, `iconOnly` (40×40 circular), `tag` (`button`|`a`), `scheme`/`color`. Slots `#icon`, default.
- **ZnChip** — `variant` (`assist`|`filter`|`input`|`suggestion`), `size` (`small` 24px | `medium` 32px | `large` 40px), `label`, `selected`, `disabled`, `elevated`, `clickable` (keyboard accessible; `filter` → `role="checkbox"` + `aria-checked`), `removable` + `removeLabel`, `scheme`/`color`. Slots `#icon` (18px), default. Events `click`, `remove`. Geometry: 32dp height, 8dp radius. `ZnSelect multiple` reuses it with the field's `size` (48/24, 56/32, 64/40).
- **ZnSwitch** — `modelValue`, `labelLeft`/`labelRight`, `textOn`/`textOff`, `disabled`, `scheme`/`color`; slots `#labelLeft`, `#labelRight`, `#iconOn`, `#iconOff`; events `update:modelValue`, `change`.

## Inputs

`ZnFieldShell` renders the shared anatomy (notched outline, floating label, hint, error). Common props: `modelValue`, `label`, `hint`, `error`, `placeholder`, `name`, `disabled`, `readonly`, `required`, `floatLabel`, `variant`, `size`. Slots `#leading`, `#trailing`. Native attributes and listeners are forwarded to the real `<input>`/`<textarea>`.

- `variant`: `outlined` (default, notched contour) | `filled` (tonal container + 1px indicator, 2px on focus/error). Also accepted by the three temporal ranges.
- `size`: `xsmall` 40px | `small` 48px | `medium` 56px (default) | `large` 64px. MD3 56dp standard, 4dp density steps (`small` = density −2, `xsmall` = density −4). Applies identically in both variants, with/without icons, and in `ZnSelect`/email/phone/number/temporal fields. `ZnSelect multiple` falls back to `small` chips when the field is `xsmall`.
- `label` optional: without it there is no notch and the placeholder stays visible — add `aria-label`.
- `floatLabel` keeps the label above the contour when empty; temporal fields force it (native controls show `dd/mm/aaaa`, `--:--`).
- Field fill uses `--md-surface-container-highest`; the outline is border-only so the editable area differs from the card surface in both themes.
- With `#leading`, the resting label shifts 44px to clear the icon.
- The outline is drawn with three panels (start border, auto-width notch, end border) instead of `fieldset`/`legend`, so the border matches the container in every browser.

| Component | Extra props | Events |
|---|---|---|
| `ZnSingleLineText` | `type`, `maxlength`, `autocomplete` | `update:modelValue`, `enter`, `focus`, `blur` |
| `ZnMultilineText` | `rows` (4), `maxlength` | `update:modelValue`, `focus`, `blur` |
| `ZnEmailInput` | `validate` (true), `invalidMessage`, `autocomplete` (`email`) | `update:modelValue`, `update:valid`, `validation(Boolean)` |
| `ZnPhoneInput` | `minDigits` (6), `maxDigits` (15), `validate`, `invalidMessage` | sanitized `update:modelValue`, `update:valid`, `validation` |
| `ZnNumberInput` | `min`, `max`, `step` (`'any'`), `validate`, `invalidMessage` | `update:modelValue` → `Number \| null`, `update:valid`, `validation` |
| `ZnDateInput`/`ZnTimeInput`/`ZnDateTimeInput` | `min`, `max`, `step` (time, datetime) | `update:modelValue`, `change`, `focus`, `blur` |
| `ZnSelect` | `options`, `multiple`, `maxVisibleItems` (6), label/hint/error/placeholder/disabled/required/variant | `update:modelValue`, `change`, `open`, `close` |
| `ZnRangeInput` | `modelValue` (number or `[start,end]`), `min`, `max`, `step`, `showValue`, `valueFormat`, `showTicks`, `centered` | `update:modelValue`, `change` |
| `ZnDateRangeInput`/`ZnTimeRangeInput`/`ZnDateTimeRangeInput` | `modelValue` `[start,end]`, `startLabel`, `endLabel`, `startName`, `endName`, `min`, `max`, `step`, `hint`, `error`, `invalidMessage`, `disabled`, `required` | `update:modelValue`, `change`, `focus`, `blur` |
| `ZnColorInput` | `modelValue` (`#RRGGBB`), common field props; native color well in `#leading` and validated hex text | `update:modelValue`, `change`, `focus`, `blur` |

Notes:
- `ZnNumberInput` wraps `ZnSingleLineText` (`type="number"`, `inputmode="decimal"`), keeps internal text for intermediate states (`1.`), and validates `min`/`max` on blur.
- `ZnSelect` renders the menu in a `Teleport` with fixed positioning; inside a `<dialog>` it teleports into the dialog (a modal would cover a `<body>` menu) and closes with it. Keyboard: arrows, Home/End, Enter/Space, Escape.
- `ZnSelect` floats its label when the selected option has a text label, including options with `value: null` (e.g. "None"); testing only `modelValue` would leave the label over the text.
- `ZnSelect` options are rendered with `ZnList`/`ZnListItem`: a `div[role=option]` row (no native `disabled`, it exposes `aria-disabled` and the click is ignored) with the option `avatar`/`icon`/`leadingText` on the left, `label` + `supportingText` in the middle and `trailingText`/check on the right.
- `ZnRangeInput` variants: continuous, discrete (`showTicks`, max 50 marks), centered, range; double values never cross.
- Temporal ranges share `ZnTemporalRange`: cross limits (`max` start = end, `min` end = start) and an error when end < start.

## Icons

`ZnIcon` props: `name` (snake_case), `family` (`filled`|`outlined`|`round`|`sharp`|`two-tone`), `size` (24), `label` (otherwise `aria-hidden`). Renders `<use>` against `<BASE_URL>icons/sprite-<family>.svg`; `loadIconFamily()` fetches a family once into `#zn-icon-sprite-host`.

Pipeline: `scan:icons` → `icon-profile.json` (`scanned` + preserved `manual`) → `generate:icons` → `public/icons/` → precached by Workbox. See [`../../../ai/workflow.md`](../../../ai/workflow.md).

## Dialogs

Mount `ZnDialogHost` once per app, then:

```js
import { useDialogs } from '@zn-apps/ui-core'
const { alert, confirm, prompt } = useDialogs()
await alert('Saved.')
const ok = await confirm('Restart the session?')
const name = await prompt('Your name:', { required: true }) // string | null
```

## Avatars

`ZnAvatar` (`media/`): `src` (URL, asset path or base64 data URL), `alt` (decorative without it), `size` (40, number or CSS unit) and `shape` = `circular` (default, 50%) | `rounded` (28%, MD3 rounded square) | `square` (4px). The image is cropped centered square with `object-fit: cover`; if `src` is empty or fails to load it renders the `#fallback` slot (default: `person` icon scaled to ~55% of the side). It never fetches or resizes: pair it with the avatar helpers.

Avatar helpers (`utils/avatar.js`, exported from the barrel):

- `AVATAR_PRESETS` = `{ thumb: 48, small: 96, medium: 192, large: 384, pwa: 512 }`; `DEFAULT_AVATAR_PRESET = 'medium'`; `avatarSizeValue(preset | px)` resolves a side (min 1, unknown preset → default).
- `downscaleImage(source, { size, type, quality })` accepts a URL/data URL or a `File`/`Blob` and returns `{ dataUrl, width, height, bytes, type }`. Center-crops to a square, caps the side at the target (never upscales), output `image/webp` at 0.9 by default.
- `downscaleImageUrl` / `downscaleImageFile` are aliases of `downscaleImage` that name the expected input.
- `dataUrlBytes(dataUrl)` estimates the stored base64 weight without decoding.

These run only in a browser (canvas + `Image`); remote URLs must be CORS-enabled to be exported. Store the returned `dataUrl` in the DB/localStorage and pass it straight to `ZnAvatar`.

## Composables & helpers

- `useOnlineStatus()` → `{ isOnline }`.
- `useWindowControlsOverlay()` → `{ isSupported, isOverlayVisible, titlebarRect }` (see above).
- `formatDate(date)` → Spanish readable date (`"28 de octubre de 2026"`).

## Tests

```bash
npx vitest run --project ui-core
```

Specs in `src/components/__tests__/` (plus `composables/__tests__`, `utils/__tests__`). `ZnAvatar.spec.js` and `utils/__tests__/avatar.spec.js` cover shapes/fallback and the presets/byte helpers.
