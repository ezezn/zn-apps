# @zn-apps/ui-data-core — manual de usuario

El contrato compartido de la familia `ui-data-*`: forma del esquema, utilidades para JSON anidado, defaults y formato de valores. Funciones puras — sin Vue ni DOM.

- Paquete: `@zn-apps/ui-data-core` · Carpeta: `shared/ui-data-core/`
- English: [Read in English](../en/README.md)

## Esquema

```js
{
  sections: [{
    title: 'Perfil', icon: 'person', collapsible: true, expanded: false,
    layout: 2,              // 1–4 columnas
    variant: 'filled',      // outlined | filled
    size: 'small',          // xsmall | small | medium | large
    fields: [{
      path: 'contact.email', type: 'email', label: 'Correo',
      variant: 'outlined', size: 'large', span: 2, labelPosition: 'inline',
      description: 'Solo laboral', placeholder: '…', required: true,
      hidden: false, disabled: false, readonly: false, error: '', default: '',
      options: [{ value: 'a', label: 'A' }], // select / multi-select
      min: 0, max: 100, step: 1,             // number / range / date / time
      rows: 4, maxlength: 500,               // textarea
      accept: 'image/*,.pdf', multiple: false, layout: 'grid', // file
      preview: true, downloadable: false, autoBase64: true     // file
    }]
  }]
}
```

## Tipos de campo

`text`, `textarea`, `email`, `phone`, `number`, `date`, `time`, `datetime`, `select`, `multi-select`, `list` (array libre de escalares), `richtext` (Markdown), `switch`, `checkbox`, `range`, `color` (`#RRGGBB`, editado con `ZnColorInput` y mostrado como muestra más su valor hex; `widget: 'hex-text'` usa un campo de texto), `currency` (`{ amount, currency }`, formateado con `decimals`, `showSymbol` y `showCode`), `file` (un archivo o un array; ver abajo).

Los campos `file` se editan con los componentes de `@zn-apps/ui-file` y usan las
claves opcionales `accept` (filtro nativo), `multiple` (valor array), `layout`
(`list` o `grid`), `preview` (miniaturas de imágenes), `downloadable` (descarga
una copia donde el usuario elija) y `autoBase64` (las imágenes pasan a data URL
para poder persistirlas).

Cada uno tiene implementación en formulario (`ZnDataField`), vista (`ZnDataViewField`) y diálogo del editor. Agregar un tipo significa implementar los tres.

## Reglas

- Columnas: `layout` 1–4; `field.span` (por defecto 1) se limita a las columnas de la sección.
- Etiquetas: `labelPosition` `top` o `inline`, por vista, sección o campo.
- Variantes/tamaños: `variant` `outlined`/`filled`, `size` `xsmall`/`small`/`medium`/`large` (40/48/56/64px); precedencia **campo → sección → contenedor** (`schema` puede fijar el default del documento).
- Los defaults vienen de `field.default` y nunca sobrescriben un valor recibido.

## Utilidades

| Grupo | Funciones |
|---|---|
| Objetos | `isObject`, `clone`, `merge`, `pathParts`, `readAt(obj, path)`, `writeAt(obj, path, value)` (copy-on-write) |
| Esquema | `schemaSections`, `schemaFields`, `sectionColumns`, `fieldSpan`, `collectDefaults`, `withDefaults(schema, value)` |
| Formato | `normalizeOptions`, `optionLabel`, `formatFieldValue(field, value, options)` con `emptyText` `'—'`, `trueText` `'Yes'`, `falseText` `'No'`, `separator` `', '` |

```js
import { FieldTypes, withDefaults, writeAt, readAt, formatFieldValue } from '@zn-apps/ui-data-core'
```

## Demo y tests

Kitchensink `/data/core`. Tests: `npx vitest run --project ui-data-core`.
