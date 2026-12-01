# Estado de trabajo — sesión en curso

> Archivo de traspaso para retomar el trabajo si la sesión termina o se cambia de modelo.
> Actualizado: 2026-11-27. Rama: `finanzes_newapp`. Sin commits nuevos.

## Qué se está implementando (en orden)

1. **Color dinámico MD3 en `ui-core`** — esquema completo generado desde una semilla
   (primario/neutral + semánticos success/warning/info/error), con contraste WCAG AA,
   aplicable al tema raíz (`ZnApp`) o a un componente y heredado por cascada CSS.
2. **Ejemplos en KitchenSink** — tarjetas con `scheme`/`color` custom y vista
   **Colores** (`/colors`) con tablas de tokens claro/oscuro, esquemas semánticos y
   *color picker* para semilla custom.
3. **`ZnColorInput` + `FieldTypes.COLOR`** — campo de color MD3 en `ui-core`, con
   paridad form / view / editor.
4. **Documentación** — arquitectura general (EN/ES), convenciones, docs de `ui-core`,
   `ui-data-core`, `ui-data-dashlet` y KitchenSink.
5. **Verificación final** — tests de los proyectos tocados y builds compartido +
   kitchensink.

## Estado actual

### Terminado y verificado

- **Finanzes** (`finanzes/`, sin trackear en git todavía): PWA completa con Dexie
  (users, accounts, transactions, balances, scheduledTransactions), Web Worker para
  saldos/agregaciones/búsquedas, usuarios con contraseña cifrada PBKDF2 + backup
  export/import, i18n dividida por secciones (`messages/<sección>.js` + `common.js`),
  icono de ahorros, estados vacíos con icono + mensaje + CTA, inputs de cuenta
  deshabilitados cuando no hay cuentas, patrón de parámetros en grillas/formularios.
- **Núcleo del color** en `shared/ui-core/src/theme/`:
  `createColorScheme`, `colorSchemeVars`, `contrastRatio`, `ensureContrast`,
  `parseColor`, `SCHEME_VARIANTS`, registro de semillas.
- **Propagación**: `ZnScheme` contenedor; props `scheme`/`color` en `ZnCard`,
  `ZnBox`, `ZnRow`, `ZnSection`, `ZnScreen`, `ZnButton`, `ZnChip`, `ZnSwitch`;
  `ZnApp` con `color` (semilla custom), `scheme` y `schemes` (semillas semánticas).
- **`global.css`** con roles ampliados claro/oscuro (secondary/tertiary, superficies,
  contenedores, outline-variant, semánticos).
- **Dashlets** (`ui-data-dashlet`) sin colores fijos: usan `currentColor` y el
  `scheme` del `ZnCard`.
- **Tests en verde**: `npx vitest run --project ui-core --project ui-data-dashlet`
  (32 archivos, 243 tests) y
  `npx vitest run --project ui-data-core --project ui-data-form --project ui-data-view`.
- **KitchenSink**: `CardsPage.vue` sección 5 (esquemas + semilla custom),
  `ColorsPage.vue` con `ColorTokenTable.vue`, ruta `/colors`, entrada de navegación
  «Colores y esquemas dinámicos» y metadatos en `demo-views.js`.
- **Campo de color**: `ZnColorInput.vue` exportado en el barrel de `ui-core`,
  `FieldTypes.COLOR` en `ui-data-core`, render en `ZnDataField` y `ZnDataViewField`;
  specs actualizados.
- **Docs ya editados**: `ai/architecture.md` (sección «Dynamic color (MD3)»),
  además de los cambios previos de i18n por secciones en `ai/`, `doc/{en,es}`,
  README y `ai/app-types.md`.

### Completado en esta sesión

1. **Documentación del color**:
   - `doc/en/architecture.md` y `doc/es/architecture.md`: principio 8 «Color dinámico».
   - `doc/en/conventions.md` y `doc/es/conventions.md`: sección «Color and contrast» /
     «Color y contraste».
   - `shared/ui-core/ai/README.md` + `shared/ui-core/doc/{en,es}/README.md`:
     sección de color dinámico, `ZnScheme`, props `scheme`/`color`,
     `ZnColorInput` y tabla de variantes/semillas.
   - `shared/ui-data-dashlet/ai/README.md`: el `variant` es un esquema heredado.
   - `shared/ui-data-core/ai/README.md` + docs EN/ES: `FieldTypes.COLOR`.
   - `kitchensink/ai/README.md`: vista `/colors` y ruta.
   - `kitchensink`: claves `nav.colors` en `en`/`es` y mapa en `App.vue`.
2. **Verificación final ejecutada**:
   - `npm run check:docs` → 315 enlaces en 67 archivos, sin errores.
   - `npx vitest run --project ui-core --project ui-data-dashlet
     --project ui-data-core --project ui-data-form --project ui-data-view
     --project kitchensink` → 37 archivos, 310 tests en verde.
     (El stderr de `ZnIcon` sobre `sprite-filled.svg` es esperado en tests aislados.)
   - `npm run build:shared` → OK.
   - `npm run build:kitchensink` → OK (incluye `ColorsPage`).

### Revisión de `/colors` y cards con esquema

No hay Chromium en este entorno (Termux/Android; Playwright no soporta Android), así
que no se pudieron tomar capturas. La revisión se hizo por auditoría de contraste y de
la cascada de tokens; se corrigieron estos defectos reales:

- **Dos paletas por defecto competían**: `ZnApp` redeclaraba `--md-*` (surface
  `#F3EDF7`, dark `#211F26`) y pisaba `global.css`. Se eliminaron esos bloques; la
  paleta por defecto vive sólo en `global.css` y botones/cards/etc. la heredan.
- **Tablas de `/colors` desactualizadas**: ahora leen los tokens vivos con un probe
  (`color-scheme-tokens.js`) para claro y oscuro, en vez de asumir el esquema
  generado; muestran el nombre real `--md-*`.
- **Chips seleccionados invisibles** sobre cards tintadas (`secondary-container` y
  `primary-container` tenían el mismo tono): en modo `container` se usan
  `secondary`/`on-secondary` para el chip, con contraste AA y forma visible.
- **Botones tonales** usan `secondary-container` (MD3), no `surface-variant`, así
  dejan de fundirse con la card.
- **Demos**: los chips usan `variant="filter"` (el estado `selected` sólo existe ahí) y
  los swatches semánticos siguen el tema activo; el preview custom ya no permite un
  modo distinto al de la app (la tabla y las cards siempre coinciden).
- Añadidos tests de contraste del chip (claro/oscuro, todas las semillas) y de que
  `ZnApp` no duplica la paleta.

Verificación: `npx vitest run --project ui-core --project kitchensink` → 29
archivos/242 tests OK; `build:shared` y `build:kitchensink` OK.

### Siguiente paso sugerido

- Hacer una revisión visual real en un navegador de escritorio y luego decidir el
  commit (incluye `finanzes/` sin trackear y todo el cambio de color).

## Archivos clave

- `shared/ui-core/src/theme/*`, `src/composables/use{SchemeStyle,ThemeMode}.js`
- `shared/ui-core/src/components/containers/{ZnScheme,ZnCard,ZnBox,ZnRow,ZnSection}.vue`
- `shared/ui-core/src/components/layout/{ZnApp,ZnScreen}.vue`
- `shared/ui-core/src/components/input/ZnColorInput.vue`
- `shared/ui-core/src/index.js`, `src/assets/css/global.css`
- `shared/ui-data-dashlet/src/components/*`
- `kitchensink/src/views/{CardsPage,ColorsPage}.vue`,
  `kitchensink/src/components/ColorTokenTable.vue`
- `finanzes/` (app completa)

## Cómo retomar

```bash
git status --short
npx vitest run --project ui-core --project ui-data-dashlet
```

## Notas

- No hay commit creado; `finanzes/` sigue sin trackear.
- `WORK_STATE.md` es de trabajo: eliminar antes de un commit final si no se quiere
  versionar.
- Regla del repo: cambios sólo de documentación no requieren tests ni builds; aquí se
  ejecutaron porque el cambio incluye código de componentes y librerías.
