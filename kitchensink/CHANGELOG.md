# Changelog

## [0.4.0] - 2026-12-28

### Español
#### Tipo de cambio: Nueva feature
- **Resumen**: Demos del campo `currency` en Kitchensink y actualización de dependencias de build para Vite 8.
- **Detalles**:
  - **Demos de datos**: muestra del campo `currency` (`profile.salary`) en el esquema de demo y en la página de datos (`/data/core`), con formato de importe, símbolo y código de moneda.
  - **Build**: `vite-plugin-pwa` actualizado a 2.0.0 para ser compatible con Vite 8 y resolver el conflicto de dependencias en `npm install`.
  - **Configuración**: alias compartidos en `vite.config.js` actualizados y dependencias reordenadas.

### English
#### Change type: New feature
- **Summary**: `currency` field demos in Kitchensink and build dependency update for Vite 8.
- **Details**:
  - **Data demos**: `currency` field sample (`profile.salary`) in the demo schema and on the data page (`/data/core`), with amount, symbol and currency code formatting.
  - **Build**: `vite-plugin-pwa` updated to 2.0.0 for Vite 8 compatibility, fixing the dependency conflict in `npm install`.
  - **Config**: shared aliases in `vite.config.js` updated and dependencies reordered.

## [0.3.0] - 2026-12-14

### Español
#### Tipo de cambio: Nueva feature
- **Resumen**: Nuevas librerías (`ui-data-grid`, `ui-calendar`, `ui-data-charts`, `ui-data-dashlet`, `ui-swiper`, `ui-media` y `ui-file`) con sus demos en kitchensink, nuevos componentes de `ui-core` (avatares, listas, alertas, drawer, color y esquemas) y tipo de campo `file` en la familia `ui-data-*`.

- **Detalles**:
  - Nueva librería `shared/ui-data-grid` con grilla de datos (filtros integrados y separados, paginación, celdas con los renderizadores de `FieldTypes`, vista de tarjetas y celdas de archivo descargables)
  - Nueva librería `shared/ui-calendar` con vistas de mes, rango, semana, día y agenda
  - Nueva librería `shared/ui-data-charts` con gráficos SVG (cartesianos, de torta, leyenda, tooltip y galería de formas)
  - Nueva librería `shared/ui-data-dashlet` con dashlets de contador, progreso, sparkline y resumen
  - Nueva librería `shared/ui-swiper` con carrusel táctil, bucle, autoplay, paginación por líneas, flechas configurables y métodos `next`/`prev`/`goTo`
  - Nueva librería `shared/ui-media` con `ZnImageViewer` (paginación, zoom, pantalla completa) y `ZnImageCropper` (recorte cuadrado/circular, aspecto configurable y ancho de salida)
  - Nueva librería `shared/ui-file` con `ZnFileInput`, `ZnFileList` y utilidades de archivos (validación, tamaño, descarga y conversión a base64)
  - `ui-data-core`: nuevo tipo de campo `file`, con soporte en `ui-data-form`, `ui-data-view` y `ui-data-editor`; el tipo `switch` admite `true-text`/`false-text`
  - `ui-core`: nuevos `ZnAlert`, `ZnAvatar`, `ZnList`/`ZnListItem`, `ZnDrawer`, `ZnColorInput` y `ZnScheme`; `ZnSelect` admite opciones enriquecidas con avatar o icono y texto secundario; nuevas utilidades de avatar (`downscaleImageFile`) y `useThemeMode`
  - Esquemas de color dinámicos: esquemas semánticos (`success`, `warning`, `info`, `error`) y generación desde una semilla personalizada
  - Nuevas páginas de demostración: `/colors`, `/avatar`, `/lists`, `/files`, `/swiper`, `/calendar/{month,range,week,day}`, `/data/grid`, `/data/charts`, `/data/charts-data`, `/data/dashlets`, `/data/dashlets-data`, `/media/viewer` y `/media/cropper`, enlazadas en la navegación agrupada e i18n
  - Perfil de demostración en `/settings` y en la tarjeta del drawer (`useProfile`), con nombre y avatar persistidos en `settings.user`
  - Tests unitarios para las nuevas librerías y para las páginas de datos, gráficos y dashlets de kitchensink

### English
#### Change type: New feature
- **Summary**: New libraries (`ui-data-grid`, `ui-calendar`, `ui-data-charts`, `ui-data-dashlet`, `ui-swiper`, `ui-media` and `ui-file`) with their kitchensink demos, new `ui-core` components (avatars, lists, alerts, drawer, color and schemes) and the `file` field type across `ui-data-*`.

- **Details**:
  - New `shared/ui-data-grid` library with a data grid (integrated and separated filters, pagination, cells rendered by the `FieldTypes` renderers, card view and downloadable file cells)
  - New `shared/ui-calendar` library with month, range, week, day and agenda views
  - New `shared/ui-data-charts` library with SVG charts (cartesian, pie, legend, tooltip and shape gallery)
  - New `shared/ui-data-dashlet` library with counter, progress, sparkline and summary dashlets
  - New `shared/ui-swiper` library with a touch carousel, loop, autoplay, line pagination, configurable arrows and `next`/`prev`/`goTo` methods
  - New `shared/ui-media` library with `ZnImageViewer` (paging, zoom, fullscreen) and `ZnImageCropper` (square/circular crop, configurable aspect and output width)
  - New `shared/ui-file` library with `ZnFileInput`, `ZnFileList` and file helpers (validation, size, download and base64 conversion)
  - `ui-data-core`: new `file` field type, supported in `ui-data-form`, `ui-data-view` and `ui-data-editor`; the `switch` type accepts `true-text`/`false-text`
  - `ui-core`: new `ZnAlert`, `ZnAvatar`, `ZnList`/`ZnListItem`, `ZnDrawer`, `ZnColorInput` and `ZnScheme`; `ZnSelect` supports enriched options with avatar or icon and supporting text; new avatar helpers (`downscaleImageFile`) and `useThemeMode`
  - Dynamic color schemes: semantic schemes (`success`, `warning`, `info`, `error`) and generation from a custom seed
  - New demo pages: `/colors`, `/avatar`, `/lists`, `/files`, `/swiper`, `/calendar/{month,range,week,day}`, `/data/grid`, `/data/charts`, `/data/charts-data`, `/data/dashlets`, `/data/dashlets-data`, `/media/viewer` and `/media/cropper`, wired into the grouped navigation and i18n
  - Demo profile on `/settings` and in the drawer card (`useProfile`), with name and avatar persisted in `settings.user`
  - Unit tests for the new libraries and for the kitchensink data, charts and dashlets pages

## [0.2.0] - 2026-11-16

### Español
#### Tipo de cambio: Nueva feature
- **Resumen**: Nuevo input numérico MD3 y tipo de campo `number` en la familia `ui-data-*`, mejoras del editor de texto enriquecido (imágenes con tamaño, enlaces editables, inserción de imágenes y tabla) y correcciones en las demos de datos.

- **Detalles**:
  - Nuevo `ZnNumberInput` en `@zn-apps/ui-core`: variantes `outlined`/`filled`, tamaños `small`/`medium`/`large`, `min`/`max`/`step`, valor emitido como `Number` o `null` y validación de rango al perder el foco
  - Nuevo tipo `number` en `ui-data-form`, `ui-data-view` y `ui-data-editor`, y campo de demo `preferences.weeklyHours`
  - Nueva página de demostración `/inputs/number` con variantes, estados y tamaños, enlazada en la navegación e i18n
  - Editor de texto enriquecido: corregido el solapamiento de la etiqueta con la toolbar en variante `filled`
  - Editor de texto enriquecido: restaurada la inserción de imágenes (el diálogo volvía a insertar el `<img>` en el documento) y los diálogos de tabla usan `ZnNumberInput` para filas y columnas
  - Imágenes con tamaño: ancho y alto en píxeles precargados con el tamaño natural de la imagen y switch "Preservar aspecto" que recalcula la dimensión opuesta; el tamaño se guarda en Markdown (`![alt](src =300x200)`)
  - Enlaces: `https://` agregado automáticamente cuando falta el protocolo, validación de la URL antes de aplicarla y edición de los valores del enlace bajo el cursor o la selección
  - Corregida la selección de variante `outlined`/`filled` y de tamaño en las páginas de prueba de datos, incluido el campo `richtext`
  - Documentación reorganizada en `doc/{en,es}` (usuario) y `ai/` (agentes), con verificador de enlaces `npm run check:docs`
  - Tests unitarios en `ui-core`, `ui-data-form`, `ui-data-view`, `ui-data-editor` y `ui-data-richtext` (308 tests passing)
  - Build de `kitchensink` exitoso con la nueva página

### English
#### Change type: New feature
- **Summary**: New MD3 number input and `number` field type across `ui-data-*`, rich text editor improvements (sized images, editable links, image and table insertion) and fixes in the data demos.

- **Details**:
  - New `ZnNumberInput` in `@zn-apps/ui-core`: `outlined`/`filled` variants, `small`/`medium`/`large` sizes, `min`/`max`/`step`, value emitted as `Number` or `null`, range validation on blur
  - New `number` type in `ui-data-form`, `ui-data-view` and `ui-data-editor`, with the `preferences.weeklyHours` demo field
  - New `/inputs/number` demo page covering variants, states and sizes, wired into navigation and i18n
  - Rich text editor: fixed the label overlapping the toolbar in the `filled` variant
  - Rich text editor: restored image insertion (the dialog now adds the `<img>` to the document) and table dialogs use `ZnNumberInput` for rows and columns
  - Sized images: width and height in pixels pre-filled with the image's natural size, plus a "Preserve aspect ratio" switch that recomputes the opposite dimension; the size is persisted in Markdown (`![alt](src =300x200)`)
  - Links: `https://` added when the protocol is missing, URL validation before applying, and editing of the link values under the cursor or selection
  - Fixed `outlined`/`filled` variant and size selection on the data demo pages, including the `richtext` field
  - Documentation reorganized into `doc/{en,es}` (users) and `ai/` (agents), with a link checker available as `npm run check:docs`
  - Unit tests in `ui-core`, `ui-data-form`, `ui-data-view`, `ui-data-editor` and `ui-data-richtext` (308 tests passing)
  - Successful `kitchensink` build with the new page

## [0.1.0] - 2026-11-13

### Español
#### Tipo de cambio: Nueva feature
- **Resumen**: Integración de librería `ui-data-richtext` con editor Markdown y vista HTML5, soporte para `field.span` entre columnas en formularios, vistas y editores, y nuevos campos de demostración en kitchensink.

- **Detalles**:
  - Nueva librería `shared/ui-data-richtext` con `ZnRichTextEditor` y `ZnRichTextView`
  - Conversores Markdown ↔ HTML con encabezados, formato inline, tablas GFM y alineación de columnas
  - Soporte `field.span` (zn-span-N) en `ZnDataField`, `ZnDataViewField` y `ZnDataEditorField`, limitado a columnas de sección y con reset responsivo en móvil
  - Campos `richtext` con `span: 2` en demos de formulario, vista y editor (sección Cuenta, 2 columnas)
  - Actualización de documentación: `docs/00-overview.md`, `docs/01-shared.md`, `AGENTS.md` y READMEs de todas las librerías
  - Tests unitarios en `ui-data-core`, `ui-data-richtext`, `ui-data-form`, `ui-data-view`, `ui-data-editor` (47 tests passing)
  - Build de producción exitoso

### English
#### Change type: New feature
- **Summary**: `ui-data-richtext` library integration with Markdown editor and HTML5 view, `field.span` column support across form/view/editor, and new kitchensink demos.

- **Details**:
  - New `shared/ui-data-richtext` library with `ZnRichTextEditor` and `ZnRichTextView`
  - Markdown ↔ HTML converters with headers, inline formatting, GFM tables and column alignment
  - `field.span` support (zn-span-N) in `ZnDataField`, `ZnDataViewField` and `ZnDataEditorField`, limited to section columns with responsive mobile reset
  - `richtext` fields with `span: 2` in form, view and editor demos (Account section, 2 columns)
  - Documentation updates: `docs/00-overview.md`, `docs/01-shared.md`, `AGENTS.md` and all library READMEs
  - Unit tests in `ui-data-core`, `ui-data-richtext`, `ui-data-form`, `ui-data-view`, `ui-data-editor` (47 tests passing)
  - Successful production build