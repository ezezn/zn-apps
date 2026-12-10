# @zn-apps/ui-media — Visor y recortador de imágenes

Dos componentes para trabajar con imágenes: `ZnImageViewer` muestra una o varias
imágenes con zoom, desplazamiento, pantalla completa y navegación entre páginas;
`ZnImageCropper` permite encuadrar una imagen nueva (zoom, reposición) y
recortarla con una forma opcional.

Ambos consumen los tokens de Material Design 3 de `ui-core`; el visor compone
`ZnSwiper`.

## ZnImageViewer

```vue
<ZnImageViewer
  v-model:index="current"
  :images="photos"
  :labels="viewerLabels"
  @change="onChange"
  @fullscreen="onFullscreen"
/>
```

`images` acepta un valor suelto o un array. Cada entrada puede ser una URL como
cadena o un objeto `{ url, alt, name }`; los objetos de `ui-file` también sirven.

| Prop | Valor por defecto | Notas |
|---|---|---|
| `images` | `[]` | cadena, `{ url, alt, name }` o un array de ambos |
| `index` | `0` | imagen inicial y visible (`v-model:index`) |
| `minZoom` / `maxZoom` / `zoomStep` | `1` / `5` / `0.5` | |
| `arrows` / `indicators` / `arrowVariant` | `true` / `true` / `elevated` | se reenvían al swiper |
| `fullscreen` | `true` | muestra el botón de pantalla completa |
| `emptyText` | `'No images'` | se muestra con un icono cuando no hay imágenes |
| `labels` | textos en inglés | zoom, pantalla completa, cerrar, anterior/siguiente, slide, barra |

Interacciones:

- Arrastra o desliza el swiper para cambiar de imagen; las flechas y los
  indicadores hacen lo mismo.
- Zoom con la barra de herramientas, la rueda del ratón, las teclas `+`/`-` o
  doble clic.
- Con el zoom por encima del 100 %, arrastra la imagen para desplazar el
  viewport; la imagen nunca deja márgenes vacíos. Cambiar de imagen reinicia el
  zoom.
- `←`/`→` cambian de imagen y `0` reinicia el zoom.
- La pantalla completa usa la Fullscreen API del navegador; si no está
  disponible, el visor ocupa la ventana con una capa fija. El botón de cerrar
  sale de ese modo.

Eventos: `update:index`, `change(index)`, `zoom(value)`, `fullscreen(boolean)`.
Métodos: `next()`, `prev()`, `goTo(index)`, `zoomIn()`, `zoomOut()`,
`resetZoom()`, `toggleFullscreen()`.

## ZnImageCropper

```vue
<ZnImageCropper
  src="/photo.png"
  v-model:shape="shape"
  :aspect="1"
  :output-width="512"
  :labels="cropLabels"
  @save="onSave"
  @cancel="dialog = false"
/>
```

| Prop | Valor por defecto | Notas |
|---|---|---|
| `src` | obligatorio | imagen a editar |
| `aspect` | `1` | relación del marco de recorte; el alto de salida la respeta |
| `shape` | `'rect'` | `rect`, `rounded` o `circle` (`v-model:shape`) |
| `shapes` | las tres | formas ofrecidas; con una sola se oculta el selector |
| `minZoom` / `maxZoom` / `zoomStep` | `1` / `5` / `0.2` | |
| `outputWidth` | `512` | ancho del canvas en px |
| `mimeType` / `quality` | `'image/png'` / `0.92` | usa `png` para conservar transparencia |
| `showActions` | `true` | botones Recortar / Cancelar |
| `labels` | textos en inglés | zoom, reiniciar, nombres de forma, recortar, cancelar |

La imagen siempre cubre el marco: arrástrala para reposicionarla y ajusta el
zoom con los botones, el rango o la rueda. La zona oscurecida marca lo que se
va a quitar y el selector de forma cambia el contorno del recorte.

`crop()` (también el botón **Recortar**) dibuja el resultado en un canvas y
devuelve `{ dataUrl, blob, width, height, shape, mimeType }`; `save` también lo
emite y `cancel` deja que quien lo usa cierre el diálogo. Usos típicos:
corregir el encuadre de una foto antes de guardarla, generar un avatar cuadrado
o recortar una imagen de portada.

## Iconos

La librería declara sus iconos en `icon-profile.json`; las apps que la componen
los reciben en el sprite compartido que genera `generate-icons.mjs`.

## Tests

`npx vitest run --project ui-media`.
