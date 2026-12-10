# @zn-apps/ui-file — AI context

File picker and file viewer for apps: `ZnFileInput` (pick one or several files,
list or grid, drag & drop, image preview, optional base64 conversion, save/cancel
mode) and `ZnFileList` (renders the same objects read-only).
Location: `shared/ui-file/`. Composes `@zn-apps/ui-core` (`ZnButton`, `ZnIcon`,
`ZnCard`); the dependency is declared in `package.json` and externalized in
`vite.config.js`.

## File object

A file is `{ url, mimeType, name, size? }`.
- `url`: http URL, path, session `blob:` URL or base64 data URL.
- `mimeType`: real MIME type (`application/pdf`) or inferred from the extension.
- `name`: original file name.
- `size`: bytes (optional).

The object is normalised on input and on output.

## Components

### ZnFileInput
- `modelValue` (object or array depending on `multiple`); emits
  `update:modelValue`, `change`, `add`, `remove`, `select`, `save`, `cancel`,
  `reject`.
- `multiple` / `layout` (`list` | `grid`) / `accept` (dialog + drop filter,
  native `<input>` syntax) / `preview` (image thumbnails) / `autoBase64`
  (images become data URLs in `url`) / `showActions` (Save / Cancel) /
  `downloadable` (per-file copy download) / `disabled` / `label` / `hint` /
  `error`. `downloadable` is forwarded to `ZnFileList` (same `layout`
  variants).
- Text actions: `addLabel`, `emptyLabel`, `dropLabel`, `removeLabel`,
  `downloadLabel`, `saveLabel`, `cancelLabel` (Spanish fallbacks).
- Modes:
  - immediate: every change emits `update:modelValue` + `change`.
  - confirm: changes stay internal; `save` emits and `cancel` restores
    `modelValue`.
- Drag & drop: the whole component is a drop target; unaccepted files are
  rejected (`reject` event) without breaking accepted ones.
- a11y: the add button and the remove button are accessible; the remove button
  takes a configurable `aria-label`.

### ZnFileList
- Read-only presentation: rows (`list`) or cards (`grid`, the same `layout`
  variants as `ZnFileInput`) with a thumbnail (images) or file icon, name, size
  and extension.
- Emits `click(file)`; `removable` emits `remove(file, index)`; `downloadable`
  shows a download action (grid: corner icon; list: row action) and emits
  `download(file, index)` after asking the user where to save a copy.
- Download uses `saveFileCopy`: `showSaveFilePicker` when available (native save
  dialog with the stored file name), otherwise the browser download. It is
  opt-in and never mutates the files.
- The icon is chosen by MIME/extension (`insert_drive_file` by default).

## Helpers (`helpers/files.js`)

Exported from the barrel:
- `FILE_EXTENSIONS` / `FILE_ICONS` / `DEFAULT_FILE_ICON`.
- `fileExtension(name)` / `mimeFromName(name)` / `fileIcon(file)` / `isImageFile(file)`.
- `extensionLabel(file)` / `formatFileSize(bytes)`.
- `matchesAccept(file, accept)`.
- `normalizeFile(file)` / `normalizeFiles(value)`.
- `fileToDataUrl(file)` (FileReader) / `createObjectUrl(file)` (blob:).
- `saveFileCopy(file, { name })`: async; saves a copy where the user chooses
  (`showSaveFilePicker` + `fetch` of `url`, else an `<a download>` fallback).
  Resolves `false` when cancelled or when the file has no `url`.

## Icons and icon profile

Icons used: `insert_drive_file`, `picture_as_pdf`, `description`,
`table_chart`, `slideshow`, `article`, `image`, `video_file`, `audio_file`,
`folder_zip`, `code`, `font_download`, `add`, `close`, `delete`, `cloud_upload`,
`download`.

`shared/ui-core/scripts/generate-icons.mjs --profile shared` includes them
because `ui-file` is listed in `SHARED_LIBRARIES`. Apps ship the shared sprite
plus their own.

## Tests

`src/helpers/__tests__/files.spec.js`, `src/components/__tests__/ZnFileList.spec.js`,
`src/components/__tests__/ZnFileInput.spec.js`.

Test technique: files are pushed onto `<input type="file">` by redefining
`Element.files` with `Object.defineProperty`; drag & drop is exercised with the
`dataTransfer.files` property of the `drop` option. `URL.createObjectURL` is
stubbed in `beforeAll`/`afterAll` to assert it is called.
