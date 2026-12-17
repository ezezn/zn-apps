# Changelog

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