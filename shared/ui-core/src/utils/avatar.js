/**
 * Helpers para preparar imágenes de avatar.
 *
 * Convierten una URL o un archivo elegido por el usuario en una data URL
 * cuadrada y reducida, lista para guardarse en una base de datos o en
 * `localStorage` sin ocupar de más. Sólo reducen: nunca amplían una imagen más
 * pequeña que el tamaño pedido.
 */

/**
 * Tamaños de avatar en px pensados para los tamaños que una PWA necesita
 * (favicon, iconos de instalación y avatares de UI).
 */
export const AVATAR_PRESETS = Object.freeze({
  thumb: 48,
  small: 96,
  medium: 192,
  large: 384,
  pwa: 512
})

/** Preset usado cuando no se indica tamaño. */
export const DEFAULT_AVATAR_PRESET = 'medium'

/** Tipos de salida admitidos por `canvas.toDataURL`. */
export const AVATAR_OUTPUT_TYPES = Object.freeze(['image/webp', 'image/jpeg', 'image/png'])

/**
 * Resuelve un preset (`'medium'`) o un número de px a un lado concreto.
 * @param {number|string} [size]
 * @returns {number}
 */
export function avatarSizeValue(size = DEFAULT_AVATAR_PRESET) {
  if (typeof size === 'number' && Number.isFinite(size)) return Math.max(1, Math.round(size))
  const preset = AVATAR_PRESETS[size]
  return preset ?? AVATAR_PRESETS[DEFAULT_AVATAR_PRESET]
}

/** Calcula el peso aproximado en bytes de una data URL en base64. */
export function dataUrlBytes(dataUrl) {
  const base64 = String(dataUrl).split(',')[1] || ''
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding)
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    if (typeof Image === 'undefined') {
      reject(new Error('downscaleImage requires a browser environment'))
      return
    }

    let url = source
    let revoke = null
    if (typeof Blob !== 'undefined' && source instanceof Blob) {
      url = URL.createObjectURL(source)
      revoke = () => URL.revokeObjectURL(url)
    }

    const image = new Image()
    // Las URLs remotas necesitan CORS para poder volcarse a un canvas.
    if (typeof url === 'string' && /^https?:/i.test(url)) image.crossOrigin = 'anonymous'
    image.onload = () => {
      revoke?.()
      resolve(image)
    }
    image.onerror = () => {
      revoke?.()
      reject(new Error('Could not load the image'))
    }
    image.src = url
  })
}

/**
 * Reduce una imagen a un avatar cuadrado y devuelve su data URL.
 *
 * Acepta una URL/ruta, una data URL o un `File`/`Blob` (por ejemplo el de un
 * `<input type="file">`). Recorta el centro en cuadrado y limita el lado al
 * tamaño pedido; si la imagen es menor, conserva su tamaño.
 *
 * @param {string|Blob} source
 * @param {object} [options]
 * @param {number|string} [options.size='medium'] Preset (`AVATAR_PRESETS`) o px.
 * @param {'image/webp'|'image/jpeg'|'image/png'} [options.type='image/webp']
 * @param {number} [options.quality=0.9] Calidad para formatos con pérdida (0–1).
 * @returns {Promise<{ dataUrl: string, width: number, height: number, bytes: number, type: string }>}
 */
export async function downscaleImage(source, options = {}) {
  const { size = DEFAULT_AVATAR_PRESET, type = 'image/webp', quality = 0.9 } = options

  if (!source) throw new Error('downscaleImage requires an image source')
  if (typeof document === 'undefined') {
    throw new Error('downscaleImage requires a browser environment')
  }

  const image = await loadImage(source)
  const naturalWidth = image.naturalWidth || image.width
  const naturalHeight = image.naturalHeight || image.height
  if (!naturalWidth || !naturalHeight) throw new Error('Could not read the image size')

  // Recorte cuadrado centrado: se toma el lado menor.
  const side = Math.min(naturalWidth, naturalHeight)
  const target = Math.min(avatarSizeValue(size), side)

  const canvas = document.createElement('canvas')
  canvas.width = target
  canvas.height = target
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Could not create a canvas context')

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    image,
    Math.round((naturalWidth - side) / 2),
    Math.round((naturalHeight - side) / 2),
    side,
    side,
    0,
    0,
    target,
    target
  )

  const dataUrl = canvas.toDataURL(type, quality)
  return {
    dataUrl,
    width: target,
    height: target,
    bytes: dataUrlBytes(dataUrl),
    type
  }
}

/** Alias de `downscaleImage` para dejar clara la entrada: una URL o ruta. */
export const downscaleImageUrl = downscaleImage

/** Alias de `downscaleImage` para el archivo de un selector de ficheros. */
export const downscaleImageFile = downscaleImage
