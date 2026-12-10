# Kitchensink — manual de usuario

Showroom de componentes, catálogo completo de iconos Material y blueprint para nuevas apps del monorepo.

- Carpeta: `kitchensink/` · Ruta de despliegue: `/zn-apps/kitchensink/`
- English: [Read in English](../en/README.md)

## Qué encontrarás

1. **Showroom** — una página interactiva por cada componente de `ui-core`, `ui-data-*`, `ui-calendar`, `ui-swiper`, `ui-about`, `settings-core` y `pwa-integration`, con todas las variantes y tamaños MD3.
2. **Catálogo de iconos** — todos los glifos de Material Design en las cinco familias (`filled`, `outlined`, `round`, `sharp`, `two-tone`).
3. **Blueprint** — la estructura de referencia para arrancar una app multi-pantalla.

## Rutas

| Grupo | Rutas |
|---|---|
| Layout y navegación | `/tabs`, `/navigation-layout`, `/layout`, `/sections`, `/screen` |
| Controles | `/buttons`, `/cards`, `/switches`, `/dialogs` |
| Entradas | `/inputs` más `/inputs/text`, `multiline`, `email`, `phone`, `number`, `date`, `time`, `datetime`, `select`, `chip`, `range`, `date-range`, `time-range`, `datetime-range` |
| Datos | `/data/core`, `/data/form`, `/data/view`, `/data/editor`, `/data/grid`, `/data/richtext`, `/data/charts`, `/data/charts-data`, `/data/dashlets`, `/data/dashlets-data` |
| Calendarios | `/calendar/month`, `/calendar/range`, `/calendar/week`, `/calendar/day` |
| Swiper | `/swiper` muestra `ZnSwiper` con autoplay, un carrusel de dashlets con `perView`, indicadores de línea, controles manuales y flechas fuera del contenido con variantes intercambiables |
| Recursos | `/icons`, `/avatar`, `/lists`, `/legacy` |
| Librerías | `/about`, `/settings`, `/pwa/color-scheme`, `/pwa/bar-styling`, `/pwa/install` |

`/` redirige a `/buttons`.

## Arquitectura

| Aspecto | Implementación |
|---|---|
| Router | `vue-router` con `createWebHistory()`; cada demo tiene URL propia |
| Layout | `ZnMasterSlaveLayout`: navegación agrupada a la izquierda, demo a la derecha; en móvil la demo conserva el foco y el botón hamburguesa abre el drawer de navegación |
| Perfil de iconos | `manual` declara el catálogo completo (~2100 glifos) para poder explorarlos todos |
| Listas | `/lists` muestra `ZnList`/`ZnListItem`: una línea, dos líneas con avatar, estados `selected`/`disabled`/`clickable`/`checkbox`, acciones a la derecha, lista dividida y filas de tres líneas, además de menús `ZnSelect` cuyas opciones siguen el mismo patrón (`avatar`, `supportingText`, `icon`, `trailingText`) |
| Avatares | `/avatar` muestra `ZnAvatar` en sus tres formas Material You y varios tamaños, con `src` por URL o base64, el slot de reserva y un selector de archivo que reduce la imagen a un tamaño de `AVATAR_PRESETS` con `downscaleImageFile()`. El resultado se puede guardar como avatar del perfil, que aparece junto al nombre en el menú lateral y en la página de configuración |
| Demos de datos | un esquema y un valor compartidos por formulario, vista y editor (`src/data/data-demo.js`), con campos `file` en lista y grilla y descarga opcional; la demo de grilla cubre el layout integrado y el de filtros/paginación separados, celdas renderizadas por tipo de campo, celdas de archivo con descarga opcional y la vista de tarjetas |
| Demos de gráficos | `/data/charts` es la galería de `ui-data-charts` (controles en vivo y miniaturas `ZnChartShape`) y `/data/charts-data` imprime los objetos `data` y `config` exactos de cada ejemplo (`src/data/charts-demo.js`) |
| Demos de dashlets | `/data/dashlets` es la galería de `ui-data-dashlet` de cards de contador y resumen con variantes en vivo, y `/data/dashlets-data` imprime los objetos `data` y `config` exactos de cada ejemplo (`src/data/dashlets-demo.js`) |
| Demos de imágenes | `/media/viewer` muestra `ZnImageViewer` de `ui-media`: un array de imágenes con índice de inicio, paginación con swiper, zoom y desplazamiento sin dejar márgenes, pantalla completa y `goTo()` desde botones externos. `/media/cropper` muestra `ZnImageCropper`: recorte cuadrado con selector en vivo de `rect`/`rounded`/`circle`, un preset 16:9 redondeado y un avatar circular recortado desde un archivo del disco, con el resultado emitido (tamaño, tipo, forma, data URL) |
| Demo del swiper | `/swiper` muestra `ui-swiper`: slides construidas con los hijos directos del slot, indicadores de puntos o línea, flechas (con margen por defecto o `arrow-placement="overlay"` para quitarlo), variantes de flecha, autoplay y navegación manual con los métodos expuestos |
| i18n | shell, navegación, tema y popup de instalación traducidos; las cadenas estáticas de las demos están en migración |

## Catálogo de iconos

`icon-profile.json` combina los iconos escaneados con la lista completa de `manual`; el script genera cinco archivos de sprite en `public/icons/` que `ZnIcon` carga por familia a demanda.

```bash
npm run scan:icons
npm run generate:icons
```

## Guía blueprint para una app nueva

1. **Estructura**: `public/` (`favicon.svg`, `pwa-icon.svg`, `pwa-icon-192.png`, `pwa-icon-512.png`), `src/{main.js,App.vue,views/}`, `index.html`, `package.json`, `vite.config.js`, `vitest.config.js`, `icon-profile.json`, y las carpetas `ai/` y `doc/{en,es}/`.
2. **Dependencias**: `@zn-apps/ui-core` (más `ui-about`, `pwa-integration`, `settings-core`, `ui-data-*` según necesidad), `vue` y `vue-router` para apps multi-pantalla.
3. **Vite**: `base: '/zn-apps/<app>/'`, `VitePWA` con manifiesto, ambos PNG (`any maskable`), `theme_color`/`background_color` `#FEF7FF`, `changelogPlugin` y el alias de `@zn-apps/pwa-integration` a su fuente.
4. **main.js**: i18n (`en`/`es`), namespace propio de settings, `initPwaInstallListener()`, `initPwaUpdateListener()`, `initPwaThemeSync()`.
5. **App.vue**: `<ZnApp>` envolviendo el layout, con `ZnPwaInstallPrompt` y `ZnPwaUpdatePrompt` como hijos directos.
6. **Registrar** la app en los workspaces del `package.json` raíz, en los scripts de iconos y en `build:production`.
7. **Verificar** con `npm run test:<app>` y `npm run build:<app>`.

## Desarrollo

```bash
npm run dev --workspace=kitchensink
npm run test:kitchensink
npm run build:kitchensink
```
