# Arquitectura

## Visión general

`zn-apps` es un monorepo de PWAs independientes en Vue 3 que comparten un sistema de diseño Material Design 3. Cada app es una SPA autónoma con su propio manifiesto, service worker, dependencias y subruta de despliegue; la carpeta `shared/` contiene librerías aisladas que las apps componen.

## Stack

| Capa | Tecnología |
|---|---|
| Framework UI | Vue 3.5, Composition API, `<script setup>` |
| Build | Vite 6, una configuración por proyecto |
| Paquetes | npm workspaces (Node ≥ 20) |
| Sistema de diseño | Tokens Material Design 3 (`--md-*`) + componentes `Zn*` |
| PWA | `vite-plugin-pwa` (manifiesto y service worker por app) |
| Testing | Vitest + `@vue/test-utils` + happy-dom, configuración modular por proyectos |
| Routing | `vue-router` 4, sólo en apps multi-pantalla |
| Tipografía | Roboto 400/500 (`@fontsource/roboto`, provista por `ui-core`) |
| i18n | `vue-i18n`, inglés y español en todas las apps |
| CI/CD | GitHub Actions → GitHub Pages |

## Estructura del repositorio

```
zn-apps/
├── index.html, sw.js            portal de entrada y su service worker
├── package.json                 workspaces y scripts de orquestación
├── vitest.config.js             proyectos Vitest centralizados
├── doc/{en,es}/                 esta documentación
├── ai/                          contexto para agentes de IA
├── shared/                      librerías con build independiente
│   ├── ui-core/                 sistema de diseño, tokens, componentes, iconos
│   ├── settings-core/           proxy profundo de configuración
│   ├── ui-about/                panel Acerca de (compone ui-core)
│   ├── pwa-integration/         estado PWA, sincronía de tema, popups
│   ├── ui-data-core/            contrato de esquema + utilidades JSON
│   ├── ui-data-form/            formularios por esquema
│   ├── ui-data-view/            presentación de sólo lectura
│   ├── ui-data-editor/          vista + edición por campo en diálogo
│   ├── ui-data-grid/            tabla de datos paginada
│   ├── ui-data-richtext/        texto enriquecido con valor Markdown
│   ├── ui-calendar/             calendarios MD3: mes/semana/día, rangos y eventos
│   ├── ui-data-dashlet/         tarjetas KPI para dashboards (compone ui-core)
│   ├── ui-data-charts/          gráficos SVG declarativos: barras, líneas, áreas, pie, donut
│   ├── ui-swiper/               swiper/carrusel de contenido (compone ui-core)
│   ├── ui-media/                visor de imágenes (zoom/desplazamiento/pantalla completa) + recortador (compone ui-core + ui-swiper)
│   └── ui-file/                 selector y lista de archivos, drag & drop, miniaturas (compone ui-core)
├── zound-box/                   PWA productiva (mono-pantalla)
├── daily-task-report/           PWA productiva (maestro-esclavo, Pinia + Dexie)
├── finanzes/                    PWA productiva (Pinia + Dexie + Web Worker)
├── zhell/                       PWA productiva (colecciones definidas por datos, Pinia + Dexie)
└── kitchensink/                 showroom, catálogo de iconos y blueprint
```

Cada proyecto incluye además `ai/` (contexto de agentes) y `doc/{en,es}/` (manual de usuario).

## Principios

### 1. Aplicaciones totalmente independientes
Cada app tiene su `package.json`, `vite.config.js`, `index.html`, service worker y `dist/`. **Nunca se comparte estado entre apps** (ni Pinia cross-app). Las subrutas son `/zn-apps/<app>/`.

### 2. Librerías compartidas: build independiente y reutilización, no duplicación
Cada librería en `shared/*` tiene su manifiesto, build de librería en Vite y tests. Una librería aísla su funcionalidad, pero no debe reimplementar UI que ya existe en una librería de nivel inferior: los componentes visuales componen `ui-core` (`ZnCard`, `ZnIcon`, `ZnButton`…) y los de datos pueden componer además `ui-data-core`. Las dependencias son unidireccionales y sin ciclos: una librería nunca importa a otra que la importe a ella, ni a una app; cada arista se declara en su `package.json` y en el `external` de `vite.config.js`. Aristas actuales: `ui-about → ui-core`, `ui-calendar → ui-core`, la familia `ui-data-*` sobre `ui-core` y `ui-data-core`, `ui-data-editor → ui-data-form + ui-data-view`, `ui-data-grid → ui-core + ui-data-core + ui-data-form + ui-data-view`, `ui-data-richtext → ui-core`, `ui-data-dashlet → ui-core`, `ui-swiper → ui-core`, `ui-media → ui-core + ui-swiper`, `ui-file → ui-core`, `ui-data-form/view → ui-file` (sus campos de archivo); `ui-data-charts` no importa ninguna otra librería compartida (sólo Vue) y se estiliza con las variables `--md-*`. Las de infraestructura (`settings-core`, `ui-data-core`) no dependen de Vue ni del DOM.

### 3. Material Design 3 centralizado
Los tokens viven en `shared/ui-core/src/assets/css/global.css`. El cambio de tema ocurre sólo en `<ZnApp mode="light|dark|system">`, que aplica `zn-theme-light`/`zn-theme-dark` en `<body>`.

### 4. Chunks de iconos generados
Los iconos se sirven desde sprites SVG por proyecto generados a partir de `icon-profile.json`; `ZnIcon` carga una familia a demanda. Nunca se distribuye la colección completa de glifos.

### 5. Internacionalización
Cada app declara mensajes `en` y `es`. Locale inicial: `settings.i18n.locale` → idioma base de `navigator.language` (`es-MX` → `es`) → `en`. Namespace propio de `settings-core` por app.

Las apps grandes dividen los mensajes en lugar de mantener un único `i18n.js`: `src/i18n/messages/` guarda un módulo por página/sección más un `common.js` compartido, y `src/i18n/index.js` los combina por locale. Cada módulo es dueño de su namespace de nivel superior, así ninguna sección pisa a otra y las dos traducciones de una sección viven juntas. `finanzes/` sigue este esquema (`common`, `shell`, `users`, `home`, `transactions`, `accounts`, `scheduled`, `settings`).

### 6. Contrato compartido de campos de datos
`ui-data-form`, `ui-data-view` y `ui-data-editor` comparten un esquema y un valor JSON. Toda capacidad de un campo debe existir en los tres renderizadores en el mismo cambio; un tipo nuevo exige implementación en `ZnDataField`, `ZnDataViewField` y el diálogo del editor.

### 7. Verificación acotada
Verifica con el comando mínimo útil para el cambio; la suite completa y `build:all` son para trabajo transversal o de release. Las tareas sólo de Markdown no ejecutan tests ni builds. CI mantiene la validación completa.

### 8. Color dinámico
Un esquema Material 3 completo se genera desde una semilla: paleta tonal → `primary`, `on-*`, superficies y contenedores de elevación, outline, más los roles semánticos `success`/`warning`/`info`/`error`. Los pares fondo/texto se fuerzan a contraste WCAG AA.

- Tema raíz: `<ZnApp mode="light|dark|system" color="#00695C">` (semilla custom) o `scheme="success"`; `schemes` sobrescribe las semillas semánticas de toda la app.
- Tema acotado: `ZnScheme`, `ZnCard`, `ZnBox`, `ZnRow`, `ZnSection`, `ZnScreen`, `ZnButton`, `ZnChip` y `ZnSwitch` aceptan `scheme` (`primary|success|warning|info|error|neutral`) o `color` (hex). Las variables se publican en la raíz del componente y las heredan todos sus descendientes por la cascada CSS, así una card, sección o página entera cambia de esquema sin pasar props hacia abajo.
- Regla: nunca fijes un par fondo/texto literal. Usa tokens `--md-*` o un `scheme`/`color`; sólo `ZnApp` declara valores globales de `--md-*`.
- `ZnColorInput` es el campo de color MD3 (pozo nativo + hex validado) y respalda `FieldTypes.COLOR`.

Kitchensink lo muestra en `/cards` (sección 5) y `/colors` (tablas de tokens claro/oscuro, esquemas semánticos y selector de semilla custom en vivo).

## Navegación maestro-esclavo

Las apps con varias pantallas usan `ZnMasterSlaveLayout`. La librería controla el armazón responsivo, así que todas las apps obtienen el mismo comportamiento de navegación sin código extra:

| Viewport / estado | Qué ve el usuario |
|---|---|
| Escritorio (≥ breakpoint) | Navegación acoplada al costado de la página activa |
| Móvil, la app arranca sin ruta seleccionada | La navegación ocupa la pantalla primero; al elegir un enlace se muestra la página |
| Móvil, la app arranca en una página (o cambia la ruta) | La página conserva el foco y un botón hamburguesa en su header abre la navegación como drawer modal |

Si aún no hay una página dibujada (por ejemplo, mientras el router resuelve la URL inicial), el layout mantiene visible la navegación en lugar de enfocar una pantalla vacía. Monta la app después de `router.isReady()` para que el primer frame ya muestre la página actual.

El drawer es `ZnDrawer`, el navigation drawer MD3 de `ui-core`: variante modal con scrim, foco atrapado, cierre por Escape/scrim y restauración del foco, más una variante `standard` acoplada. Las apps sólo enlazan la ruta a `viewKey` y entregan los slots de navegación y contenido; nunca implementan el drawer, el breakpoint ni un botón de regreso.

## Atributos de documento en Zhell

Zhell separa los tipos de atributo de documento de la implementación de campos de `ui-data-*`. Los tipos se configuran en `zhell/src/config/attribute-types.json` con comportamiento, validación, visualización y valores por defecto, además del tipo de campo de `ui-data-core` que respaldan. Los tipos soportados son texto de una sola línea, texto multilínea, opción simple, opciones múltiples, fecha, moneda, número, correo, URL, teléfono, color y selector de documento. Cada atributo de un tipo de documento puede sobrescribir esos valores; `attributeToSchemaField` combina las sobrescrituras en un campo de esquema de `ui-data-core` para que listas, vistas y editores puedan presentar los atributos de otra forma sin cambiar los datos almacenados. El color se guarda como string hexadecimal, la moneda como `{ amount, currency }`, las fechas como ISO con fecha y hora, y las opciones pueden escribirse en línea o provenir de una lista configurada.

## Relacionado

- [Primeros pasos](./getting-started.md) · [Tipos de app](./app-types.md) · [Convenciones](./conventions.md)
- [Manual de ui-core](../../shared/ui-core/doc/es/README.md) · [Manual de ui-data-core](../../shared/ui-data-core/doc/es/README.md)
