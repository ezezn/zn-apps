# Zhell — AI context

Local engine and runner for user-defined data apps. Each collection (project) defines document types, custom fields, query lists and permissions, and runs over its own isolated local data.

Stack: Vue 3 `<script setup>` (plain JS), Pinia, Dexie 4, Vue Router, vue-i18n, `@zn-apps/ui-core`, `@zn-apps/ui-data-{core,form,view,grid}`, `@zn-apps/settings-core`, `@zn-apps/pwa-integration`. Base `/zn-apps/zhell/`. UI strings live in `src/i18n/messages/{common,home,editor,executor}.js` (`en` + `es`).

## Persistence (Dexie)

| Scope | Database name | Stores | Files |
|---|---|---|---|
| Shared catalog | `zhell-catalog` | `collections` (key `projectName`) | `src/db/catalogDatabase.js`, `catalogRepository.js` |
| Collection structure | `zhell/<projectName>/structure` | `spec` (key `id` = `projectName`) | `src/db/collectionDatabases.js`, `structureRepository.js` |
| Collection data | `zhell/<projectName>/data` | `documents` (`++id, typeId, name, createdAt, updatedAt, createdBy`) | `dataRepository.js` |

- `collectionDatabases.js` caches open Dexie instances per `projectName`; validates `projectName` before opening; `deleteCollectionDatabases` closes and deletes both DBs.
- `collectionManager.js` orchestrates create/load/save/remove: writes structure spec + catalog entry (`buildCatalogEntry`: folder, db names, permissions, counts), migrates documents when `projectName` is renamed (copy to new DB, remove catalog entry, delete old DB).
- `projectName` is a kebab-case slug (`helpers/projectName.js`): sanitized from display name, max 48 chars, `^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$`, reserved names (`catalog`, `structure`, `data`, `index`, `system`, `zhell`), collision suffixes `-2`, `-3`…; `displayName` stays separate and editable.
- Catalog entry stores `projectName`, `displayName`, `description`, `createdBy`, timestamps, `folder`, `databases.{structure,data}`, `permissions`, `schemaVersion`, `typeCount`, `listCount`.

## Spec model (`helpers/spec.js`, `SPEC_VERSION = 1`)

- `documentTypes[]`: `{ id, name, description, fields[] }`. Every document has mandatory predefined attributes `id`, `name`, `createdAt`, `updatedAt`, `createdBy`; custom fields live under `document.data.<key>`.
- `fields[]`: `{ key, label, type, required, defaultValue, options[{value,label}], config }`. `type` is an **attribute type** from `helpers/attributeTypes.js` (decoupled from `ui-data-core` `FieldTypes`): `single-line-text`, `multi-line-text`, `single-option`, `multi-option`, `date`, `currency`, `number`, `email`, `url`, `phone`, `color`, `document-picker`. Legacy `FieldTypes` values are still normalized for backward compatibility. Keys snake_case `^[a-z][a-z0-9_]*$`, reserved keys rejected, duplicates removed on normalize. Fields are edited inline from expandable cards in `TypePanel` (`store.patchField(typeId, index, patch)` tolerates transitional keys; validation still blocks save); the add dialog offers one button per attribute type.
- **Attribute types** (`src/config/attribute-types.json` + `helpers/attributeTypes.js`): each type declares defaults for `behavior`, `validation`, `visualization` and `default`, plus its backing `fieldType`. `attributeToSchemaField` merges overrides with the type defaults into a `ui-data-core` schema field (`required` combines field flag and config; option source, document picker restrictions, date format, currency decimals/symbols, number limits, color widget and validation flags are forwarded); `getAttributeTypeConfig`, `normalizeAttributeConfig`, `attributeTypeToFieldType` and `SUPPORTED_ATTRIBUTE_TYPES` expose the configuration for editor/overrides in lists, views and editors. `color` is stored as a hex string (`#RRGGBB`), `currency` as `{ amount, currency }`, `date` as an ISO date/time string, `document-picker` as a document id; `single-option`/`multi-option` take inline `options` or a configured list as source.
- **Field configurators** (`src/components/fields/`): reusable components to view/edit a field `config` by attribute type. `FieldConfigurator.vue` resolves the component from `fieldConfiguratorRegistry.js` (map `type -> component`); every configurator receives `type`, `modelValue` (config), `lists`, `documentTypes`, emits `update:modelValue`, and shares `composables/useFieldConfig.js` (`valueOf(group, key)`, `set(group, key, value)` over normalized defaults). `FieldConfigGroup` titles each group (behavior, validation, visualization), `FieldOptionsEditor` edits `options` rows, `FieldDefaultValueInput` renders the default-value control per type. Add or override a type by registering another component in the registry.
- `lists[]`: `{ id, typeId, name, filters[], sort{field,direction}, isDefault }`. `normalizeSpec` guarantees exactly one built-in default list per type (`default-<typeId>`, no filters, placed first) and drops orphan lists. Built-in list names are derived from the type name with `builtinListName(typeName, locale)` (e.g. `Notas` → `Todas las Notas`, `Notes` → `All Notes`); `listDisplayName(list, type, locale)` resolves the visible label and `editor.updateType` keeps the default list in sync. Filters use operators `eq|neq|contains|gt|gte|lt|lte|empty|not_empty`; `filters.js` applies `applyList` (filter then sort, empty values last).
- `permissions`: `{ view, edit, data: { read, create, update, delete } }`, each rule `{ scope: 'public'|'restricted'|'owner', users[] }`. Creator always allowed; `permissions.js` exposes `canViewCollection`, `canEditCollection`, `canUseData`. Defaults: view/read public, edit/create/update/delete owner. `canEditCollection` also rejects role `user`.
- `users` (`helpers/users.js`): `USER_ROLES = ['admin', 'creator', 'user']`; initial user is `admin`. `canManageUsers` (admin only), `canCreateCollections` (admin/creator), `canEditCollectionDefinition` (not `user`), `isLastAdmin`. Users are stored as `{ id, name, role }`.
- `views`: `{ pages: [], detail: { mode: 'default' } }` — reserved for future custom pages; executor currently renders the default detail dialog.
- `validateSpec` returns error map keyed by path (`projectName`, `displayName`, `type:<id>:name`, `field:<typeId>:<key>:*`, `list:<id>:*`) with i18n error codes.

## Helpers

- `attributeTypes.js`: loads `config/attribute-types.json`; exposes the attribute-type constants, default config lookup/normalization and `attributeToSchemaField` (attribute -> `ui-data-core` schema field). `documents.js`'s `customFieldToSchemaField` delegates to it for attribute types.
- `fieldKinds.js`: the only place that lists field-type keys. Families: boolean (`switch`, `checkbox`), numeric, multi-value, option, currency, color. `isAttributeField`, `normalizeFieldType` (falls back to text) and `isOptionField` etc. are used by `spec.js`, `documents.js`, `FieldDialog` and `ListPanel` instead of repeating type comparisons. Legacy `FieldTypes` (`switch`, `checkbox`, `list`…) stay supported: they are not attribute types.
- `predefinedFields.js`: single source for the mandatory attributes. `PREDEFINED_ATTRIBUTES` (id first, `FieldTypes`, used by the editor list and view schema), `PREDEFINED_ATTRIBUTE_KEYS`, `PREDEFINED_FIELDS`/`PREDEFINED_FIELD_KEYS` (filter order, `id` last). `documents.js` and `filters.js` re-export them.
- `documents.js`: `buildDocumentFormSchema` (`ZnDataForm`), `buildDocumentViewSchema` (`ZnDataView`), `createDocumentDraft`, `validateDocument`, `normalizeDocumentInput`, `nowIso`, `PREDEFINED_ATTRIBUTES` (re-export).
- `filters.js`: `filterDocuments`, `sortDocuments`, `applyList`, `PREDEFINED_FIELDS` (re-export).
- `format.js`: `formatDateTime`.
- `permissions.js`, `projectName.js`, `spec.js` as above.

## Stores (Pinia)

- `session`: `users` list `{ id, name, role }` persisted in `settings.users` and active `user` in `settings.user` (migrates legacy single user as `admin`). Exposes `isAdmin`, `canCreateCollections`, `setUser`, `createUser`/`updateUser`/`removeUser` (admin-only, guards the last admin).
- `catalog`: collection entries, `load`/`createCollection`, `applyEntry` after editor save.
- `collectionLoad.js`: `readCollection(projectName, { notFoundKey, errorKey })` shared by the editor and executor stores; returns `ok` / `missing` / `error` so both stores only map i18n keys.
- `editor`: master-slave draft of one spec (`load`, `select`, `updateGeneral`, `updatePermission`, CRUD for types/fields/lists/filters, `save` with validation + permission check, `dirty`, `validationErrors`). Newly created collections open straight in the editor.
- `executor`: loads spec, enforces `canView` + `canRead`, selects first type/default list, exposes `visibleDocuments` (via `applyList`), `canCreate/Update/Delete` (one rule over `DATA_ACTIONS`), document CRUD through `db/dataRepository.js`.

## Pages / routes

| Route | Page | Notes |
|---|---|---|
| `/` | `views/HomePage.vue` | Launcher without app nav bar; visible collection cards per `canViewCollection` showing name, description and creator; create collection dialog only for admin/creator (display name, description, initial type; no default-list choice because the built-in list is derived from the type), edit link per `canEditCollection`, open app disabled without `canUseData('read')`; `UserMenu` in header actions. |
| `/editor/:projectName` | `views/EditorPage.vue` | `ZnMasterSlaveLayout` + `ZnScreen`. Master: `CollectionSelector` in title slot (switch to another visible collection; takes all available header width; no Home entry), general, types (add/select), lists (add/select, built-in list labelled from its type), permissions, and a Run button with `play_arrow` icon (disabled while `dirty`) to the executor. Slave: `GeneralPanel`, `TypePanel` (`AddFieldDialog`, expandable `FieldEditorCard` with `FieldConfigurator`, `FieldOptionsEditor`, `FieldDefaultValueInput`), `ListPanel` (`RuleEditor` for filters, operator/value/order; built-in list name disabled), `PermissionsPanel` (view/edit + data read/create/update/delete via `RuleEditor`/`ZnDataForm`). Explicit save button; renames route after projectName change. `UserMenu` in master actions on mobile and slave actions on desktop. |
| `/app/:projectName` | `views/ExecutorPage.vue` | `ZnMasterSlaveLayout`; master title is `CollectionSelector` (no Home link) and lists types/lists plus edit link; slave `ZnDataGrid` with row action opening `DocumentDetailDialog` (`ZnDataView`) and `DocumentDialog` (`ZnDataForm`); permission-gated create/edit/delete; standalone states for loading/not-found/denied/no types. `UserMenu` in master actions on mobile and slave actions on desktop. |
| `/users` | `views/UsersPage.vue` | Standalone admin page (`beforeEnter` redirects non-admin to Home): list users with role select and delete, create user form with role hint. Not embedded in the master-slave layout and no `UserMenu`; Back to Home action. |

Local layout CSS in `src/style.css` lets the master `ZnScreen` heading/branding flex to the available width so `CollectionSelector` does not truncate the collection name unnecessarily.

Shared local components: `EmptyState.vue` (empty/denied state), `PageStatus.vue` (loading/error wrapper for the full-page states), `CollectionSelector.vue` (collection dropdown in master title, no Home entry), `UserMenu.vue` (avatar/name dropdown with switch-user and admin link to `/users`), `UserSwitchDialog.vue` (choose active user). Dropdowns close on outside pointerdown and Escape through `composables/useDismissable.js`; `composables/useValidationErrors.js` translates `editor.validationErrors` paths for the panels. Nav and user-button CSS lives in `src/styles/shell.css` (scoped `src` import by both collection pages); the shared editor panel structure lives in `src/styles/editorPanel.css`. Icons: `zhell/icon-profile.json` manual list covers dynamic `ZnIcon`/`EmptyState`/`ZnAlert` names; regenerate with `npm run icons` in `zhell/`.

## Verification

- `npx vitest run --project zhell` — helper + store specs (40 tests) in `src/**/__tests__/*.spec.js`.
- `npm run build:zhell` — Vite PWA build.
- `npm run check:aliases` — shared alias coverage.

No fake-indexeddb dependency: DB layer is tested indirectly via mocked `collectionManager`/`dataRepository` in store specs.
