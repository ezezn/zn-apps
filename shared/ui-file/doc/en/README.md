# @zn-apps/ui-file — File selector and file list

Pick one or several files, display them as a list or a grid, preview images as
thumbnails, drag & drop onto the component, convert images to base64, and
confirm changes with Save/Cancel. Two components: `ZnFileInput` (editing) and
`ZnFileList` (read-only preview).

## Object model

A file is `{ url, mimeType, name, size? }`:
- `url`: http URL, path, a session `blob:` URL, or a base64 data URL.
- `mimeType`: real MIME type or inferred from the extension.
- `name`: original file name.
- `size`: bytes (optional).

The component normalises incoming values and emits the same shape.

## ZnFileInput

```vue
<ZnFileInput
  v-model="files"
  multiple
  accept="image/*,.pdf"
  :autoBase64="true"
  layout="grid"
  :showActions="true"
  label="Select files"
  :remove-label="'Remove file'"
/>
```

Props:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `modelValue` | `FileObject` or `FileObject[]` | `null` | one file or array (with `multiple`) |
| `multiple` | boolean | `false` | several files → array |
| `layout` | `'list'` \| `'grid'` | `'list'` | compact rows or cards with preview |
| `accept` | string | `''` | file dialog + drop filter (`image/*,.pdf`) |
| `preview` | boolean | `true` | thumbnails for images |
| `autoBase64` | boolean | `false` | images become data URLs in `url` |
| `showActions` | boolean | `false` | Save / Cancel mode |
| `disabled` | boolean | `false` | |
| `label` | string | `''` | heading |
| `hint` | string | `''` | |
| `error` | string | `''` | displayed as alert |
| `addLabel` | string | `'Add files'` \| `'Add file'` | fallback for single/multiple |
| `emptyLabel` | string | `'Drag files here'` \| `'Drag the file here'` | |
| `dropLabel` | string | `'or choose from the device'` | |
| `removeLabel` | string | `'Remove file'` | a11y label for the remove button |
| `downloadable` | boolean | `false` | download a copy of each file |
| `downloadLabel` | string | `'Download file'` | a11y label for the download button |
| `saveLabel` | string | `'Save'` | |
| `cancelLabel` | string | `'Cancel'` | |

Emits: `update:modelValue`, `change`, `add`, `remove`, `select`, `download`,
`save`, `cancel`, `reject`.

Modes:
- **Immediate**: every addition/removal emits `update:modelValue` + `change`.
- **Confirm**: with `showActions` → `save` emits, `cancel` restores `modelValue`.
  Changes are local; nothing is emitted until saved.

Drag & drop: the whole component is a drop target; dropped files are filtered by
`accept` and `reject`-ed if needed, without breaking accepted ones.

Remove: in grid mode a button in the top-right corner of each card; in list mode
a button on the right of the row. Both emit `remove(file, index)`.

Image thumbnails: when `preview` and the file is an image the card/row shows an
`<img>` thumbnail with `object-fit: cover`; otherwise the file icon.

## ZnFileList

```vue
<ZnFileList
  :files="files"
  layout="list"
  :preview="true"
  :removable="false"
  :downloadable="true"
  @click="openFile"
/>
```

Props:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `files` | `FileObject[]` | `[]` | |
| `layout` | `'list'` \| `'grid'` | `'list'` | same variants as `ZnFileInput` |
| `preview` | boolean | `true` | |
| `removable` | boolean | `false` | enable the remove action |
| `downloadable` | boolean | `false` | download a copy of each file |
| `downloadLabel` | string | `'Download file'` | a11y label |

Emits: `click(file)`, `remove(file, index)`, `download(file, index)`.

Download is opt-in. The component asks where to save the copy: with the File
System Access API it opens the system save dialog suggesting the stored file
name and writes the content there; otherwise it falls back to the browser
download. In grid mode the action is an icon in the bottom-right corner of the
card; in list mode it is a button on the row.

## Icons and icon profile

The icon set is listed in `icon-profile.json`: `insert_drive_file`,
`picture_as_pdf`, `description`, `table_chart`, `slideshow`, `article`,
`image`, `video_file`, `audio_file`, `folder_zip`, `code`, `font_download`,
`add`, `close`, `delete`, `cloud_upload`, `download`.

`shared/ui-core/scripts/generate-icons.mjs --profile shared` includes `ui-file`
because it is in `SHARED_LIBRARIES`; apps already ship the shared icon sprite.

## Notes

- `<input type="file">` is hidden; a button opens it. `accept` is passed to the
  input and to the drop filter.
- The `url` of new files is a `blob:` URL; only images become data URLs when
  `autoBase64` is on. Consumers must decide how to persist the URL (DB, base64,
  storage).
- Object URLs are session-scoped; remove them manually if the file leaves the
  screen.
