# @zn-apps/ui-core — manual de usuario

Sistema de diseño Material Design 3 para todas las apps del monorepo: componentes, tokens CSS, composables, utilidades y sistema de chunks de iconos.

- Paquete: `@zn-apps/ui-core` · Carpeta: `shared/ui-core/`
- English: [Read in English](../en/README.md)

## Instalación y uso

```js
import '@zn-apps/ui-core/dist/ui-core.css'
import { ZnApp, ZnScreen, ZnSection, ZnCard, ZnButton } from '@zn-apps/ui-core'
```

Importa siempre desde el barrel del paquete, nunca por ruta de archivo. Toda app debe envolverse en `<ZnApp>`.

```vue
<ZnApp mode="system">
  <ZnScreen title="Mi app">
    <ZnSection title="Contenido">…</ZnSection>
  </ZnScreen>
</ZnApp>
```

## Tema

`ZnApp` es el único interruptor de tema: `mode` = `system` (por defecto), `light` o `dark`. Aplica `zn-theme-light`/`zn-theme-dark` en `<body>` y sigue la preferencia del sistema en modo `system`.

Todos los colores y espaciados provienen de tokens `--md-*` (definidos en `src/assets/css/global.css`): `primary`, `on-primary`, `primary-container`, `background`, `on-background`, `surface`, `surface-container-low`, `surface-container-highest` (fondo de inputs), `surface-variant`, `on-surface-variant`, `outline`, `error`, `secondary-container`, `section-gap`… Cada uno tiene valor claro y oscuro; úsalos en lugar de colores literales.

### Color dinámico

`ui-core` genera un esquema MD3 completo desde una semilla: paleta tonal, `primary`/`on-*`, superficies y contenedores de elevación, outline y los roles semánticos `success`, `warning`, `info` y `error`. Los pares texto/fondo mantienen contraste WCAG AA en ambos temas, así nunca eliges el color del texto a mano.

- **Tema de la app**: `<ZnApp mode="system" color="#00695C">` usa tu semilla como color primario. `scheme="success"` aplica un esquema predefinido a toda la app, y `schemes="{ success: '#1B5E20' }"` personaliza las semillas semánticas.
- **Tema acotado**: `ZnScheme`, `ZnCard`, `ZnBox`, `ZnRow`, `ZnSection`, `ZnScreen`, `ZnButton`, `ZnChip` y `ZnSwitch` aceptan `scheme="primary|success|warning|info|error|neutral"` o `color="#RRGGBB"`. Las variables generadas se aplican en ese componente y las hereda todo su contenido, así una card, una sección o una página entera pueden usar otro esquema sin pasar props a los hijos.

```vue
<ZnCard scheme="success" variant="filled" title="Balance">
  <ZnButton scheme="success" variant="outlined">Ver detalle</ZnButton>
</ZnCard>

<ZnScheme color="#00695C" surface>
  <ZnSection title="Custom">…</ZnSection>
</ZnScheme>
```

Nunca combines un fondo literal con un color de texto literal: usa tokens o un esquema y deja que el sistema sostenga el contraste. Kitchensink `/colors` tabula todos los tokens en claro y oscuro y permite probar una semilla custom.

## Componentes

**Layout** — `ZnApp`, `ZnScreen` (`title`, `subtitle`, `menuLabel`; slots `#icon`, `#title`, `#actions`), `ZnScrollArea`, `ZnMasterSlaveLayout` (`viewKey`, `breakpoint`; slots `#master`, default), `ZnSection` (`title`, `collapsible`, `expanded`, `columns` 0–10, hijos `.zn-span-N`), `ZnTabs` (`tabs`, `modelValue`, `variant` primary/secondary; slot `#panel`), `ZnDrawer` (`modelValue`, `variant` modal/standard, `side` start/end, `width`, `label`, `closeButton`, `closeLabel`, `closeOnEscape`, `closeOnScrim`; slots `#header`, default).

En escritorio `ZnMasterSlaveLayout` muestra la navegación al costado del contenido. En móvil muestra una sola pantalla a la vez: si la app arranca sin ruta seleccionada, la navegación ocupa la pantalla primero; si arranca en una página (contenido primero), la página conserva el foco y el botón hamburguesa del header abre la navegación como drawer modal. Las apps no implementan nada de esto.

El header de pantalla usa una única geometría en todos los paneles, así los títulos del maestro y del contenido quedan en la misma línea. Sus medidas son variables CSS en `.zn-screen`: `--zn-screen-header-height` (72px), `--zn-screen-header-padding-inline` (24px), `--zn-screen-header-compact-height` (60px), `--zn-screen-header-compact-padding-inline` (16px) y `--zn-screen-content-padding` (24px); a ≤600px pasan a 64px/16px/64px/16px/16px. Un contexto que incrusta la pantalla (panel lateral, drawer, vista dividida) sobrescribe esas variables en su propio ancestro `.zn-screen` y no debe redeclarar `height`, `min-height` ni el padding vertical del header. Mantén la misma forma de título/subtítulo en ambos paneles: el header centra el bloque del encabezado, así que un subtítulo agrega una línea y desplaza el título.

**Window Controls Overlay** — una PWA de escritorio instalada puede integrar los controles nativos de ventana en la Top App Bar. Agrega `display_override: ['window-controls-overlay', 'standalone']` al manifest (mantén `display: 'standalone'` como respaldo) y conserva `theme_color`/`background_color` en `#FEF7FF` para coincidir con `--md-background` claro. No hacen falta cambios en los componentes: un `ZnScreen` fuera de un layout pasa a ser la titlebar nativa (su header usa `env(titlebar-area-x/y/width/height)`, el contenido empieza debajo y las acciones se reducen a 32px), mientras que `ZnMasterSlaveLayout` reserva los controles nativos como padding y fija ambas cabeceras al alto de la titlebar para que sus títulos sigan alineados. Los headers y títulos son arrastrables (`app-region: drag`); los elementos interactivos quedan excluidos automáticamente y los widgets propios pueden excluirse con la clase `.zn-no-drag`. Nunca dibujes botones propios de minimizar/maximizar/cerrar. Para probarlo, instala la app y abre Chrome/Edge DevTools → Application → Manifest → Window Controls Overlay.

**Contenedores y controles** — `ZnAlert` (`modelValue`, `variant` success/info/warning/error, `size` small/medium/large, `dismissible`, `dismissLabel`; slot por defecto para el mensaje, slots `#icon` y `#actions`; la X emite `update:modelValue` con `false` y `dismiss`), `ZnBox` (filled/elevated/outlined), `ZnRow` (flex: `padding`, `gap`, `align`, `justify`, `direction`, `wrap`), `ZnCard` (`title`, `variant`, `image`, `imageVariant` header/full), `ZnButton` (`variant` filled/tonal/elevated/outlined/text, `iconOnly`, `tag`), `ZnChip` (assist/filter/input/suggestion; `size` small 24px / medium 32px / large 40px; `selected`, `clickable`, `removable`), `ZnSwitch` (`labelLeft`/`labelRight`, `textOn`/`textOff`, slots de iconos).

Su escala `size` ajusta padding, icono, área de cierre, alto del botón de acción y tipografía (small para banners contextuales dentro de una sección, medium por defecto, large para avisos destacados). `ZnAlert` es un mensaje persistente dentro del contenido, no un snackbar: permanece en el layout, se anuncia (`status` para success/info, `alert` para warning/error), puede mostrar un botón de acción mediante `#actions` y se puede ocultar con la X de la derecha cuando `dismissible` es verdadero. Úsalo para avisos contextuales de una sección de la página; para acciones que deban interrumpir, usa un diálogo o una capa transitoria.

**Entradas** — `ZnSingleLineText`, `ZnMultilineText`, `ZnEmailInput`, `ZnPhoneInput`, `ZnNumberInput`, `ZnDateInput`, `ZnTimeInput`, `ZnDateTimeInput`, `ZnSelect`, `ZnRangeInput`, `ZnDateRangeInput`, `ZnTimeRangeInput`, `ZnDateTimeRangeInput`, `ZnColorInput` (pozo de color nativo más texto `#RRGGBB` validado). Todas comparten la anatomía MD3 (etiqueta flotante, muesca, hint, error) con:

| Prop | Valores |
|---|---|
| `variant` | `outlined` (por defecto) · `filled` |
| `size` | `xsmall` 40px · `small` 48px · `medium` 56px (por defecto) · `large` 64px |
| comunes | `label`, `hint`, `error`, `placeholder`, `disabled`, `readonly`, `required`, `floatLabel` |
| slots | `#leading`, `#trailing` |

- `label` es opcional (aporta `aria-label`); `floatLabel` la mantiene flotando aunque el campo esté vacío.
- `ZnEmailInput` valida al perder el foco y emite `update:valid`/`validation`; `ZnPhoneInput` sanea la entrada y valida la cantidad de dígitos (`minDigits` 6, `maxDigits` 15); `ZnNumberInput` emite `Number | null` y valida `min`/`max` al perder el foco.
- `ZnSelect` soporta `multiple` (chips MD3), `maxVisibleItems`, teleporta su menú (también dentro de diálogos) y es navegable por teclado. La etiqueta flota siempre que la opción seleccionada tenga texto, incluidas las opciones con valor `null` (por ejemplo "Ninguna"). Las opciones también aceptan `avatar`, `icon`, `leadingText`, `supportingText` y `trailingText`, que el menú dibuja con el patrón `ZnList`/`ZnListItem`.
- **Listas** — `ZnList` (`tag`, `role`, `divided`, `condensed`) contiene filas `ZnListItem`: `label`, `supportingText`, `leadingText`, `avatar` (40px), `icon`, `trailingText`, `checkbox`/`checked`, `selected`, `disabled`, `clickable`, `lines`, `condensed`. Slots `#leading`, `#supporting`, `#trailing` y `#action` (sus clicks no llegan a la fila). Alturas MD3: 56px una línea, 72px dos líneas, 88px tres líneas; `condensed` en la lista (o en un item) las reduce a 40/56/72px con avatar de 32px.

```vue
<ZnList divided>
  <ZnListItem
    v-for="user in users"
    :key="user.id"
    :label="user.name"
    :supporting-text="user.email"
    :avatar="user.photo"
  >
    <template #action>
      <ZnButton variant="text" icon-only @click="edit(user)">Editar</ZnButton>
    </template>
  </ZnListItem>
</ZnList>
```
- `ZnRangeInput` ofrece variantes continua, discreta (`showTicks`), centrada y de doble actuador.
- Los rangos temporales validan que el fin no sea anterior al inicio.

**Media** — `ZnIcon` (`name` en snake_case, `family` filled/outlined/round/sharp/two-tone, `size`, `label`), `ZnImage`, `ZnAvatar` (`src` URL/base64, `alt`, `size` 40px, `shape` circular/rounded/square; slot `#fallback` cuando no hay imagen).

**Diálogos** — monta `ZnDialogHost` una vez y usa `const { alert, confirm, prompt } = useDialogs()`.

## Composables y utilidades

- `useOnlineStatus()` → `{ isOnline }`.
- `formatDate(date)` → fecha legible en español.
- Helpers de avatar: `AVATAR_PRESETS` (`thumb` 48, `small` 96, `medium` 192, `large` 384, `pwa` 512), `downscaleImage(source, { size, type, quality })`, `downscaleImageUrl`, `downscaleImageFile` y `dataUrlBytes`.

### Avatares

`ZnAvatar` muestra una imagen pequeña ya disponible como URL o base64. La forma Material You se elige con `shape`: `circular` (por defecto), `rounded` (cuadrado redondeado) o `square`. Sin imagen muestra el slot `#fallback` o un icono de persona.

```vue
<script setup>
import { ZnAvatar } from '@zn-apps/ui-core'
const user = { name: 'Ada', photo: 'data:image/webp;base64,…' }
</script>

<template>
  <ZnAvatar :src="user.photo" :alt="user.name" :size="56" shape="rounded" />
</template>
```

Para guardar un avatar sin conservar la foto completa, reducila primero. Los helpers aceptan una URL o el `File` de un `<input type="file">` y devuelven una data URL cuadrada y centrada:

```js
import { downscaleImage, downscaleImageFile, AVATAR_PRESETS } from '@zn-apps/ui-core'

// Desde un selector de archivos
const file = event.target.files[0]
const { dataUrl, bytes } = await downscaleImageFile(file, { size: 'large' }) // 384px

// Desde una URL (debe permitir CORS)
const { dataUrl: fromUrl } = await downscaleImage('https://example.com/photo.jpg', {
  size: AVATAR_PRESETS.medium // 192px
})

await saveAvatar(user.id, dataUrl) // base64 listo para guardar en la base de datos
```

Los tamaños son presets: `thumb` 48, `small` 96, `medium` 192 (por defecto), `large` 384 y `pwa` 512 (el tamaño de icono que necesita una PWA). También se puede pasar un número de píxeles. Los helpers sólo reducen: una imagen más chica conserva su tamaño. La salida es WebP con calidad 0.9 por defecto; pasa `type: 'image/jpeg'` o `'image/png'` si necesitas otro formato.

## Iconos

Agrega `<ZnIcon name="volume_up" />`, ejecuta `npm run build:icons` y haz commit de `icon-profile.json` y `public/icons/*.svg`. `ZnIcon` descarga cada sprite de familia una vez y lo cachea; los builds de producción usan los sprites versionados.

## Demos y tests

Cada componente se demuestra en Kitchensink (`/buttons`, `/inputs/*`, `/data/*`, `/icons`…). Tests: `npx vitest run --project ui-core`.
