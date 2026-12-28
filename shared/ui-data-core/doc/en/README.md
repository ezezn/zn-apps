# @zn-apps/ui-data-core — user manual

The shared contract behind the `ui-data-*` family: schema shape, nested JSON helpers, defaults and value formatting. Pure functions — no Vue, no DOM.

- Package: `@zn-apps/ui-data-core` · Folder: `shared/ui-data-core/`
- Spanish: [Leer en español](../es/README.md)

## Schema

```js
{
  sections: [{
    title: 'Perfil', icon: 'person', collapsible: true, expanded: false,
    layout: 2,              // 1–4 columns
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

## Field types

`text`, `textarea`, `email`, `phone`, `number`, `date`, `time`, `datetime`, `select`, `multi-select`, `list` (free scalar array), `richtext` (Markdown), `switch`, `checkbox`, `range`, `color` (`#RRGGBB`, edited with `ZnColorInput` and shown as a swatch plus its hex value; `widget: 'hex-text'` uses a text input), `currency` (`{ amount, currency }`, formatted with `decimals`, `showSymbol` and `showCode`), `file` (one file object or an array; see below).

`file` fields are edited with the `@zn-apps/ui-file` components and use the
optional keys `accept` (native filter), `multiple` (array value), `layout`
(`list` or `grid`), `preview` (image thumbnails), `downloadable` (downloads a
copy where the user chooses) and `autoBase64` (images become data URLs so they
can be persisted).

Each one has an implementation in the form (`ZnDataField`), the view (`ZnDataViewField`) and the editor dialog. Adding a type means implementing all three.

## Rules

- Columns: `layout` 1–4; `field.span` (default 1) is clamped to the section columns.
- Labels: `labelPosition` `top` or `inline`, per view, section or field.
- Variants/sizes: `variant` `outlined`/`filled`, `size` `xsmall`/`small`/`medium`/`large` (40/48/56/64px); precedence **field → section → container** (`schema` may set the document default).
- Defaults come from `field.default` and never override a received value.

## Utilities

| Group | Functions |
|---|---|
| Objects | `isObject`, `clone`, `merge`, `pathParts`, `readAt(obj, path)`, `writeAt(obj, path, value)` (copy-on-write) |
| Schema | `schemaSections`, `schemaFields`, `sectionColumns`, `fieldSpan`, `collectDefaults`, `withDefaults(schema, value)` |
| Format | `normalizeOptions`, `optionLabel`, `formatFieldValue(field, value, options)` with `emptyText` `'—'`, `trueText` `'Yes'`, `falseText` `'No'`, `separator` `', '` |

```js
import { FieldTypes, withDefaults, writeAt, readAt, formatFieldValue } from '@zn-apps/ui-data-core'
```

## Demo and tests

Kitchensink `/data/core`. Tests: `npx vitest run --project ui-data-core`.
