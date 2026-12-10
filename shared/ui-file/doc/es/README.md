# @zn-apps/ui-file — Selector y lista de archivos

Elige uno o varios archivos, muéstralos como lista o grilla, muestra
miniaturas de imágenes, arrastra y suelta archivos sobre el componente,
convierte imágenes a base64 y confirma los cambios con Guardar/Cancelar. Dos
componentes: `ZnFileInput` (edición) y `ZnFileList` (vista de solo lectura).

## Modelo de archivo

Un archivo es `{ url, mimeType, name, size? }`:
- `url`: URL http, ruta, `blob:` de la sesión o data URL base64.
- `mimeType`: tipo MIME real o inferido por extensión.
- `name`: nombre original del archivo.
- `size`: bytes (opcional).

El componente normaliza los valores que recibe y los que emite.

## ZnFileInput

```vue
<ZnFileInput
  v-model="archivos"
  multiple
  accept="image/*,.pdf"
  :autoBase64="true"
  layout="grid"
  :showActions="true"
  label="Seleccionar archivos"
  :remove-label="'Quitar archivo'"
/>
```

Props:

| Prop | Tipo | Valor por defecto | Notas |
|---|---|---|---|
| `modelValue` | `FileObject` o `FileObject[]` | `null` | un archivo o array (con `multiple`) |
| `multiple` | boolean | `false` | varios archivos → array |
| `layout` | `'list'` \| `'grid'` | `'list'` | filas compactas o tarjetas con preview |
| `accept` | string | `''` | filtro del diálogo y del arrastre (`image/*,.pdf`) |
| `preview` | boolean | `true` | miniaturas para imágenes |
| `autoBase64` | boolean | `false` | las imágenes pasan a data URLs en `url` |
| `showActions` | boolean | `false` | modo Guardar / Cancelar |
| `disabled` | boolean | `false` | |
| `label` | string | `''` | título |
| `hint` | string | `''` | |
| `error` | string | `''` | se muestra como alerta |
| `addLabel` | string | `'Agregar archivos'` \| `'Agregar archivo'` | |
| `emptyLabel` | string | `'Arrastra los archivos aquí'` \| `'Arrastra el archivo aquí'` | |
| `dropLabel` | string | `'o elige desde el dispositivo'` | |
| `removeLabel` | string | `'Quitar archivo'` | etiqueta a11y del botón de quitar |
| `downloadable` | boolean | `false` | descargar una copia de cada archivo |
| `downloadLabel` | string | `'Descargar archivo'` | etiqueta a11y del botón de descarga |
| `saveLabel` | string | `'Guardar'` | |
| `cancelLabel` | string | `'Cancelar'` | |

Emits: `update:modelValue`, `change`, `add`, `remove`, `select`, `download`,
`save`, `cancel`, `reject`.

Modos:
- **Inmediato**: cada alta o baja emite `update:modelValue` + `change`.
- **Confirmación**: con `showActions` → `save` emite, `cancel` restaura
  `modelValue`. Los cambios son internos; nada se emite hasta guardar.

Arrastrar y soltar: todo el componente es destino de soltar; los archivos no
aceptados se rechazan (evento `reject`) sin romper los aceptados.

Quitar: en grilla, botón en la esquina superior derecha de cada tarjeta; en lista,
botón a la derecha de la fila. Ambos emiten `remove(file, index)`.

Miniatura de imagen: si `preview` está activo y el archivo es imagen, la fila o
la tarjeta muestran un `<img>` con `object-fit: cover`; en otro caso el icono de
archivo.

## ZnFileList

```vue
<ZnFileList
  :files="archivos"
  layout="list"
  :preview="true"
  :removable="false"
  :downloadable="true"
  @click="abrirArchivo"
/>
```

Props:

| Prop | Tipo | Valor por defecto | Notas |
|---|---|---|---|
| `files` | `FileObject[]` | `[]` | |
| `layout` | `'list'` \| `'grid'` | `'list'` | las mismas variantes que `ZnFileInput` |
| `preview` | boolean | `true` | |
| `removable` | boolean | `false` | habilita la acción de quitar |
| `downloadable` | boolean | `false` | descargar una copia de cada archivo |
| `downloadLabel` | string | `'Descargar archivo'` | etiqueta a11y |

Emits: `click(file)`, `remove(file, index)`, `download(file, index)`.

La descarga es opcional. El componente pregunta dónde guardar la copia: con la
File System Access API abre el diálogo del sistema sugiriendo el nombre
propio del archivo y escribe allí el contenido; si no está disponible usa la
descarga habitual del navegador. En grilla la acción es un icono en la
esquina inferior derecha de la tarjeta; en lista es un botón en la fila.

## Icones y perfil de iconos

El conjunto de iconos está en `icon-profile.json`: `insert_drive_file`,
`picture_as_pdf`, `description`, `table_chart`, `slideshow`, `article`,
`image`, `video_file`, `audio_file`, `folder_zip`, `code`, `font_download`,
`add`, `close`, `delete`, `cloud_upload`, `download`.

`shared/ui-core/scripts/generate-icons.mjs --profile shared` incluye `ui-file`
porque está en `SHARED_LIBRARIES`; las apps ya distribuyen el sprite compartido.

## Notas

- `<input type="file">` está oculto; un botón lo abre. `accept` se pasa al
  input y al filtro de arrastre.
- El `url` de los archivos nuevos es un `blob:`; solo las imágenes se pasan a
  data URLs cuando `autoBase64` está activo. El consumidor decide cómo
  persistir el `url`.
- Las URLs de objeto son de sesión; si el archivo sale de la pantalla hay que
  liberarlas manualmente.
