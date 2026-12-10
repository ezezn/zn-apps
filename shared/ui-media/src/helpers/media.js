/**
 * Helpers de `@zn-apps/ui-media`.
 *
 * La geometría (encaje `contain`, límites de desplazamiento y plan de recorte)
 * vive aquí, separada de los componentes y del canvas, para poder probarla sin
 * DOM. `exportCroppedImage` es la única función que toca `<canvas>`.
 */

/** Formas de recorte admitidas. */
export const CropShapes = Object.freeze({
  RECT: 'rect',
  ROUNDED: 'rounded',
  CIRCLE: 'circle'
})

/** Radio del recorte redondeado, relativo al lado menor. */
export const ROUNDED_RADIUS_RATIO = 0.12

function clamp(value, min, max) {
  const clamped = Math.min(Math.max(value, min), max)
  // Evita -0 en desplazamientos y en las comparaciones de estado.
  return clamped === 0 ? 0 : clamped
}

/**
 * Normaliza el valor de `images` a `{ url, alt, name }[]`.
 *
 * Acepta una cadena, un objeto `{ url, src, alt, name }` o un array de ambos,
 * de modo que sirve tanto para URLs sueltas como para los archivos de
 * `@zn-apps/ui-file`.
 */
export function normalizeImages(value) {
  const list = Array.isArray(value) ? value : value == null ? [] : [value]

  return list
    .map((item) => {
      if (typeof item === 'string') return { url: item, alt: '', name: '' }
      if (!item || typeof item !== 'object') return { url: '', alt: '', name: '' }
      return {
        url: String(item.url ?? item.src ?? ''),
        alt: String(item.alt ?? item.name ?? ''),
        name: String(item.name ?? '')
      }
    })
    .filter((image) => image.url)
}

/**
 * Tamaño que ocupa una imagen con `object-fit: contain` dentro de una caja.
 * Devuelve ceros cuando falta algún dato, para que los componentes no dividan
 * entre cero antes de que la imagen cargue.
 */
export function containSize({ naturalWidth, naturalHeight, boxWidth, boxHeight }) {
  if (!naturalWidth || !naturalHeight || !boxWidth || !boxHeight) {
    return { width: 0, height: 0 }
  }

  const ratio = Math.min(boxWidth / naturalWidth, boxHeight / naturalHeight)
  return { width: naturalWidth * ratio, height: naturalHeight * ratio }
}

/**
 * Escala mínima para que una imagen cubra por completo el marco de recorte.
 */
export function coverScale({ naturalWidth, naturalHeight, frameWidth, frameHeight }) {
  if (!naturalWidth || !naturalHeight || !frameWidth || !frameHeight) return 1
  return Math.max(frameWidth / naturalWidth, frameHeight / naturalHeight)
}

/**
 * Limita el desplazamiento del visor: la imagen siempre cubre la caja, así que
 * el margen máximo es el excedente escalado dividido por dos.
 *
 * `contentWidth`/`contentHeight` son las medidas de la imagen ya encajada
 * (sin `zoom`); el zoom se aplica aquí.
 */
export function clampPan({
  offsetX = 0,
  offsetY = 0,
  contentWidth = 0,
  contentHeight = 0,
  boxWidth = 0,
  boxHeight = 0,
  zoom = 1
}) {
  const maxX = Math.max(0, (contentWidth * zoom - boxWidth) / 2)
  const maxY = Math.max(0, (contentHeight * zoom - boxHeight) / 2)

  return {
    offsetX: clamp(offsetX, -maxX, maxX),
    offsetY: clamp(offsetY, -maxY, maxY)
  }
}

/**
 * Limita el desplazamiento dentro del marco de recorte: la imagen cubre el
 * marco, por lo que no puede aparecer un borde vacío.
 */
export function clampCropOffsets({
  offsetX = 0,
  offsetY = 0,
  imageWidth = 0,
  imageHeight = 0,
  scale = 1,
  frameWidth = 0,
  frameHeight = 0
}) {
  const minX = Math.min(0, frameWidth - imageWidth * scale)
  const minY = Math.min(0, frameHeight - imageHeight * scale)

  return {
    offsetX: clamp(offsetX, minX, 0),
    offsetY: clamp(offsetY, minY, 0)
  }
}

/**
 * Traduce el estado del cropper (zoom y desplazamiento en px del marco) a un
 * plan de dibujo sobre el canvas de salida.
 *
 * El ancho de salida manda; el alto se deriva del aspecto del marco.
 * `dx`/`dy` son negativos porque el punto (0, 0) del marco es el origen.
 */
export function createCropPlan({
  naturalWidth = 0,
  naturalHeight = 0,
  frameWidth = 0,
  frameHeight = 0,
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
  outputWidth = 512
}) {
  if (!naturalWidth || !naturalHeight || !frameWidth || !frameHeight) return null

  const scale = coverScale({ naturalWidth, naturalHeight, frameWidth, frameHeight }) * zoom
  const offsets = clampCropOffsets({
    offsetX,
    offsetY,
    imageWidth: naturalWidth,
    imageHeight: naturalHeight,
    scale,
    frameWidth,
    frameHeight
  })

  const width = Math.max(1, Math.round(outputWidth))
  const height = Math.max(1, Math.round(width * (frameHeight / frameWidth)))
  const ratio = width / frameWidth

  return {
    outputWidth: width,
    outputHeight: height,
    scale,
    offsetX: offsets.offsetX,
    offsetY: offsets.offsetY,
    dx: offsets.offsetX * ratio,
    dy: offsets.offsetY * ratio,
    dw: naturalWidth * scale * ratio,
    dh: naturalHeight * scale * ratio
  }
}

/** Traza el contorno de la forma de recorte en el contexto del canvas. */
export function traceShape(ctx, { shape = CropShapes.RECT, width = 0, height = 0 } = {}) {
  ctx.beginPath()

  if (shape === CropShapes.CIRCLE) {
    ctx.ellipse(width / 2, height / 2, width / 2, height / 2, 0, 0, Math.PI * 2)
    return
  }

  if (shape === CropShapes.ROUNDED) {
    const radius = Math.min(width, height) * ROUNDED_RADIUS_RATIO
    ctx.moveTo(radius, 0)
    ctx.lineTo(width - radius, 0)
    ctx.quadraticCurveTo(width, 0, width, radius)
    ctx.lineTo(width, height - radius)
    ctx.quadraticCurveTo(width, height, width - radius, height)
    ctx.lineTo(radius, height)
    ctx.quadraticCurveTo(0, height, 0, height - radius)
    ctx.lineTo(0, radius)
    ctx.quadraticCurveTo(0, 0, radius, 0)
    ctx.closePath()
    return
  }

  ctx.rect(0, 0, width, height)
}

/**
 * Dibuja la imagen recortada en un canvas y la devuelve como data URL y Blob.
 *
 * Sólo hay transparencia en `png`/`webp`; para `circle` se recomienda `png`.
 * Devuelve `null` cuando no hay canvas disponible (entornos sin DOM).
 */
export async function exportCroppedImage({
  image,
  plan,
  shape = CropShapes.RECT,
  mimeType = 'image/png',
  quality = 0.92
} = {}) {
  if (!image || !plan || typeof document === 'undefined') return null
  if (!plan.outputWidth || !plan.outputHeight) return null

  const canvas = document.createElement('canvas')
  canvas.width = plan.outputWidth
  canvas.height = plan.outputHeight

  const ctx = canvas.getContext?.('2d')
  if (!ctx) return null

  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.save()
  traceShape(ctx, { shape, width: canvas.width, height: canvas.height })
  ctx.clip()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, plan.dx, plan.dy, plan.dw, plan.dh)
  ctx.restore()

  const dataUrl = canvas.toDataURL(mimeType, quality)
  const blob = await new Promise((resolve) => {
    if (typeof canvas.toBlob !== 'function') {
      resolve(null)
      return
    }
    canvas.toBlob(resolve, mimeType, quality)
  })

  return {
    dataUrl,
    blob,
    width: canvas.width,
    height: canvas.height,
    shape,
    mimeType
  }
}
