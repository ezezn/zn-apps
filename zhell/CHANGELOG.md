# Changelog

## [0.3.0] - 2026-12-28

### Español
#### Tipo de cambio: Nueva feature
- **Resumen**: Editor de campos por tarjetas con configuradores reutilizables, nuevo campo `currency` y mejoras de estabilidad y estado en Zhell.
- **Detalles**:
  - **Editor de campos**: cada atributo se muestra como tarjeta expandible (`FieldEditorCard`) con diálogo de alta por tipo (`AddFieldDialog`). El tipo se puede cambiar y las opciones se agrupan en comportamiento, validación y visualización (`FieldConfigurator`, `FieldConfigGroup`).
  - **Configuradores por tipo**: componentes reutilizables para texto, texto multilínea, opciones, fecha, moneda, número, color y selector de documentos, registrados en un registro por tipo de atributo.
  - **Valor por defecto**: control adaptado a cada tipo (`FieldDefaultValueInput`: selector de color, interruptor, lista de opciones, importe y moneda…).
  - **Campo `currency`**: soporte en formulario, vista y editor con `ZnDataCurrencyInput`, decimales, símbolo y código de moneda; nuevo campo `color` con widget de texto hex.
  - **Validaciones y tipos**: opciones de máximo de caracteres, patrón, mínimo/máximo numérico y validaciones de email, URL, teléfono y hex en `ui-data-*`.
  - **Estados y UI**: componente `PageStatus` para carga y error, cierre de desplegables con Escape y clic fuera (`useDismissable`), traducción de errores de validación (`useValidationErrors`) y estilos de panel y cabecera.
  - **Build**: `vite-plugin-pwa` actualizado a 2.0.0 para ser compatible con Vite 8.

### English
#### Change type: New feature
- **Summary**: Card-based field editor with reusable configurators, new `currency` field, and stability and state improvements in Zhell.
- **Details**:
  - **Field editor**: each attribute shows as an expandable card (`FieldEditorCard`) with an add dialog per type (`AddFieldDialog`). The type can be changed and options are grouped into behavior, validation and visualization (`FieldConfigurator`, `FieldConfigGroup`).
  - **Per-type configurators**: reusable components for text, multi-line text, options, date, currency, number, color and document picker, registered in a per-attribute-type registry.
  - **Default value**: control adapted to each type (`FieldDefaultValueInput`: color picker, switch, option select, amount and currency…).
  - **`currency` field**: support in form, view and editor with `ZnDataCurrencyInput`, decimals, symbol and currency code; new `color` field with hex-text widget.
  - **Validations and types**: max length, pattern, numeric min/max and email, URL, phone and hex validation options in `ui-data-*`.
  - **States and UI**: `PageStatus` component for loading and error states, dropdowns close on Escape and outside click (`useDismissable`), validation error translation (`useValidationErrors`) and panel and header styles.
  - **Build**: `vite-plugin-pwa` updated to 2.0.0 for Vite 8 compatibility.

## [0.2.0] - 2026-12-17

### Español
#### Tipo de cambio: Nueva feature
- **Resumen**: Motor y ejecutor local de aplicaciones definidas por datos (Zhell): colecciones, tipos de documento, listas, permisos y administración de usuarios.
- **Detalles**:
  - **Colecciones**: Creación, edición y eliminación de colecciones con nombre, descripción y creador. Vista de inicio con tarjetas por colección y selector de colección en cabeceras.
  - **Tipos de documento**: Definición de tipos con campos (FieldTypes), formularios y vistas generadas automáticamente.
  - **Listas**: Listas builtin ("Todas las notas") y listas personalizadas por colección, con filtrado y ordenación.
  - **Permisos**: Roles de usuario (admin, creator, user) y permisos por colección (lectura, escritura, edición).
  - **Usuarios**: Página aislada de administración de usuarios (solo admin) con cambio de rol y eliminación.
  - **Editor**: Panel maestro-esclavo para editar tipos, campos, listas y permisos. Botón ejecutar habilitado solo sin cambios pendientes.
  - **Ejecutor**: Visualización y gestión de documentos con diálogos de creación y detalle.
  - **i18n**: Soporte bilingüe (es/en) con resolución de locale.
  - **PWA**: Aplicación instalable con service worker y manifest.

### English
#### Change type: New feature
- **Summary**: Data-driven application engine and runner (Zhell): collections, document types, lists, permissions, and user management.
- **Details**:
  - **Collections**: Create, edit, and delete collections with name, description, and creator. Home view with collection cards and collection selector in headers.
  - **Document types**: Type definitions with fields (FieldTypes), auto-generated forms and views.
  - **Lists**: Built-in lists ("All notes") and custom lists per collection, with filtering and sorting.
  - **Permissions**: User roles (admin, creator, user) and per-collection permissions (read, write, edit).
  - **Users**: Isolated user management page (admin only) with role changes and deletion.
  - **Editor**: Master-slave panel for editing types, fields, lists, and permissions. Execute button enabled only when no pending changes.
  - **Runner**: Document viewing and management with creation and detail dialogs.
  - **i18n**: Bilingual support (es/en) with locale resolution.
  - **PWA**: Installable application with service worker and manifest.
" 