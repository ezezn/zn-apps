# @zn-apps/ui-media — AI context

Image viewer and image cropper. Composes `@zn-apps/ui-core` (`ZnButton`,
`ZnIcon`) and `@zn-apps/ui-swiper` (`ZnSwiper` for the viewer pages); both edges
are declared in `package.json` and externalized in `vite.config.js`.
Location: `shared/ui-media/`.

## Components

### ZnImageViewer
| Prop | Type | Default | Behavior |
|---|---|---|---|
| `images` | array \| string \| object | `[]` | `{ url, alt, name }`, strings, or `{ url, src, name }` (ui-file objects); normalized with `normalizeImages`. |
| `index` | number | `0` | Visible image; `v-model:index`. Clamped to the list. |
| `minZoom` / `maxZoom` / `zoomStep` | number | `1` / `5` / `0.5` | Zoom limits; `minZoom` is the fit-to-stage scale. |
| `arrows` / `indicators` | boolean | `true` | Forwarded to `ZnSwiper` (arrows overlay, line indicators). |
| `arrowVariant` | string | `elevated` | `ZnSwiper` arrow variant. |
| `fullscreen` | boolean | `true` | Shows the fullscreen button. |
| `emptyText` | string | `'No images'` | Empty state next to `image_not_supported`. |
| `labels` | object | English set | `zoomIn`, `zoomOut`, `reset`, `fullscreen`, `exitFullscreen`, `close`, `previous`, `next`, `slide`, `toolbar`. |

Events: `update:index` + `change(index)` on every page change, `zoom(value)`,
`fullscreen(boolean)`.
Exposed: `index`, `zoom`, `isFullscreen`, `next()`, `prev()`, `goTo(i)`,
`zoomIn()`, `zoomOut()`, `resetZoom()`, `toggleFullscreen()`.

Behavior rules:
1. Zoom/pan belong to the **active image only** and reset on page change.
2. Pan activates when `zoom > minZoom`; the image is `object-fit: contain`, so
   `clampPan` uses `containSize` and the stage rect. Drag uses pointer events
   with pointer capture; double click toggles 1× ⇄ 2×; wheel and `+`/`-`/`0`
   zoom; ←/→ change image.
3. Fullscreen uses `element.requestFullscreen()` when available and falls back
   to the `zn-image-viewer--fullscreen` fixed overlay class; `fullscreenchange`
   keeps the state in sync.
4. Colors come only from `--md-*` tokens.

### ZnImageCropper
| Prop | Type | Default | Behavior |
|---|---|---|---|
| `src` | string | required | Image to crop (URL, data URL, blob URL). |
| `aspect` | number | `1` | Crop frame ratio; the output height derives from it. |
| `shape` | `'rect' \| 'rounded' \| 'circle'` | `'rect'` | Crop shape; `v-model:shape`. |
| `shapes` | array | all three | Offered shapes; with one, the selector is hidden. |
| `minZoom` / `maxZoom` / `zoomStep` | number | `1` / `5` / `0.2` | Image covers the frame at `1`; zoom never exposes an empty edge. |
| `outputWidth` | number | `512` | Canvas width; `outputHeight = width × frameHeight/frameWidth`. |
| `mimeType` / `quality` | string/number | `'image/png'` / `0.92` | `toDataURL`/`toBlob` output. Use `png` to keep shape transparency. |
| `showActions` | boolean | `true` | Crop / cancel buttons. |
| `labels` | object | English set | `zoom`, `zoomIn`, `zoomOut`, `reset`, `shape`, `rect`, `rounded`, `circle`, `crop`, `cancel`. |

Events: `update:shape(shape)`, `crop(result)`, `save(result)`, `cancel`.
Exposed: `zoom`, `crop()`, `save()`, `reset()`, `zoomIn()`, `zoomOut()`,
`selectShape(shape)`.
`crop()`/`save()` resolve `{ dataUrl, blob, width, height, shape, mimeType }` or
`null` before the image/frame is measured.

Behavior rules:
1. The image always **covers** the frame (`coverScale`); drag repositions it and
   `clampCropOffsets` keeps every frame edge covered.
2. Zoom is applied around the frame center so the framing is preserved.
3. The mask is a frame-sized element with a huge outer `box-shadow`; `rounded`
   uses a 12% radius and `circle` 50%, so the dimmed area matches the shape.
4. Export happens in `exportCroppedImage` (helper) with `traceShape` clipping;
   no canvas work in the component except the measured frame.

## Helpers (`helpers/media.js`, exported from the barrel)

`CropShapes`, `normalizeImages`, `containSize`, `coverScale`,
`clampPan`, `clampCropOffsets`, `createCropPlan`, `traceShape`,
`exportCroppedImage`, `ROUNDED_RADIUS_RATIO`. Geometry is DOM-free so it is
unit-tested directly.

## Icons and icon profile

`fullscreen`, `fullscreen_exit`, `zoom_in`, `zoom_out`, `close`, `crop`,
`crop_square`, `rounded_corner`, `circle`, `check`, `restart_alt`,
`image_not_supported` in `icon-profile.json`. `ui-media` is listed in
`SHARED_LIBRARIES` of `generate-icons.mjs`, so apps that compose it ship these
icons in their sprite.

## Tests

`src/helpers/__tests__/media.spec.js`, `src/components/__tests__/ZnImageViewer.spec.js`,
`src/components/__tests__/ZnImageCropper.spec.js` →
`npx vitest run --project ui-media`. Canvas is stubbed with
`vi.spyOn(HTMLCanvasElement.prototype, …)`; the cropper frame rect and the
image `naturalWidth/Height` are defined manually because happy-dom has no layout
or image decoding.
