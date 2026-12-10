/**
 * Helpers de archivos para `@zn-apps/ui-file`.
 *
 * El objeto lógico de un archivo es `{ url, mimeType, name }` (más `size`
 * opcional). `url` puede ser una URL http, una ruta, un blob: de la sesión o
 * una data URL base64.
 */

/** Extensiones reconocidas por el ícono y por `accept`. */
export const FILE_EXTENSIONS = Object.freeze({
  pdf: 'pdf',
  doc: 'word',
  docx: 'word',
  odt: 'word',
  rtf: 'word',
  xls: 'sheet',
  xlsx: 'sheet',
  ods: 'sheet',
  csv: 'sheet',
  ppt: 'slides',
  pptx: 'slides',
  odp: 'slides',
  txt: 'text',
  md: 'text',
  log: 'text',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  avif: 'image',
  bmp: 'image',
  svg: 'image',
  ico: 'image',
  mp4: 'video',
  webm: 'video',
  mov: 'video',
  avi: 'video',
  mkv: 'video',
  mp3: 'audio',
  wav: 'audio',
  ogg: 'audio',
  flac: 'audio',
  m4a: 'audio',
  zip: 'archive',
  rar: 'archive',
  '7z': 'archive',
  tar: 'archive',
  gz: 'archive',
  bz2: 'archive',
  js: 'code',
  mjs: 'code',
  ts: 'code',
  jsx: 'code',
  tsx: 'code',
  json: 'code',
  html: 'code',
  css: 'code',
  py: 'code',
  java: 'code',
  rb: 'code',
  go: 'code',
  rs: 'code',
  ttf: 'font',
  otf: 'font',
  woff: 'font',
  woff2: 'font'
})

/** Icono Material por familia de archivo. */
const FAMILY_ICONS = Object.freeze({
  pdf: 'picture_as_pdf',
  word: 'description',
  sheet: 'table_chart',
  slides: 'slideshow',
  text: 'article',
  image: 'image',
  video: 'video_file',
  audio: 'audio_file',
  archive: 'folder_zip',
  code: 'code',
  font: 'font_download'
})

/** Icono Material cuando no se reconoce la extensión. */
export const DEFAULT_FILE_ICON = 'insert_drive_file'

/** Iconos que usan los componentes de la librería. */
export const FILE_ICONS = Object.freeze([
  ...Object.values(FAMILY_ICONS),
  DEFAULT_FILE_ICON,
  'add',
  'close',
  'delete',
  'cloud_upload',
  'download',
  'image'
])

/** MIME de respaldo para extensiones comunes (drag & drop sin `file.type`). */
const MIME_BY_EXTENSION = Object.freeze({
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  csv: 'text/csv',
  txt: 'text/plain',
  md: 'text/markdown',
  json: 'application/json',
  zip: 'application/zip',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  mp3: 'audio/mpeg',
  wav: 'audio/wav'
})

/** Extensión en minúsculas, sin punto ('' si el nombre no la tiene). */
export function fileExtension(name = '') {
  const base = String(name).split(/[\\/]/).pop() || ''
  const index = base.lastIndexOf('.')
  if (index <= 0 || index === base.length - 1) return ''
  return base.slice(index + 1).toLowerCase()
}

/** MIME inferido por la extensión del nombre ('' si no se conoce). */
export function mimeFromName(name = '') {
  return MIME_BY_EXTENSION[fileExtension(name)] || ''
}

/** `true` si el archivo es una imagen (por MIME o por extensión). */
export function isImageFile(file = {}) {
  const mimeType = String(file.mimeType || file.type || '').toLowerCase()
  if (mimeType) return mimeType.startsWith('image/')
  return FILE_EXTENSIONS[fileExtension(file.name)] === 'image'
}

/** Icono Material del archivo según su MIME y extensión. */
export function fileIcon(file = {}) {
  const mimeType = String(file.mimeType || file.type || '').toLowerCase()
  if (mimeType.startsWith('image/')) return FAMILY_ICONS.image
  if (mimeType.startsWith('video/')) return FAMILY_ICONS.video
  if (mimeType.startsWith('audio/')) return FAMILY_ICONS.audio
  if (mimeType === 'application/pdf') return FAMILY_ICONS.pdf
  if (mimeType.includes('word')) return FAMILY_ICONS.word
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return FAMILY_ICONS.sheet
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) {
    return FAMILY_ICONS.slides
  }
  if (mimeType.startsWith('font/')) return FAMILY_ICONS.font
  if (mimeType === 'application/zip' || mimeType.includes('compressed')) {
    return FAMILY_ICONS.archive
  }
  if (mimeType === 'application/json' || mimeType.startsWith('text/html')) {
    return FAMILY_ICONS.code
  }
  if (mimeType.startsWith('text/')) return FAMILY_ICONS.text

  const family = FILE_EXTENSIONS[fileExtension(file.name)]
  return FAMILY_ICONS[family] || DEFAULT_FILE_ICON
}

/** Etiqueta corta de la extensión (`PDF`, `PNG`, `—`). */
export function extensionLabel(file = {}) {
  const extension = fileExtension(file.name)
  return extension ? extension.toUpperCase() : ''
}

/** Peso legible (`120 kB`, `1,4 MB`…). */
export function formatFileSize(bytes) {
  const value = Number(bytes)
  if (!Number.isFinite(value) || value <= 0) return ''
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(value < 10240 ? 1 : 0)} kB`
  return `${(value / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * ¿El archivo entra en la lista `accept` del input?
 *
 * `accept` usa la misma sintaxis que el atributo nativo: `image/*`, `.pdf`,
 * `application/pdf` o una lista separada por comas. Vacío acepta todo.
 */
export function matchesAccept(file = {}, accept = '') {
  const rules = String(accept)
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
  if (rules.length === 0) return true

  const name = String(file.name || '').toLowerCase()
  const mimeType = String(file.mimeType || file.type || mimeFromName(name)).toLowerCase()

  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule)
    if (rule.endsWith('/*')) return mimeType.startsWith(rule.slice(0, -1))
    return mimeType === rule
  })
}

/** Normaliza un valor del modelo a `{ url, mimeType, name, size? }`. */
export function normalizeFile(file = {}) {
  const name = String(file.name || '')
  return {
    url: String(file.url || ''),
    mimeType: String(file.mimeType || file.type || mimeFromName(name) || 'application/octet-stream'),
    name,
    ...(file.size === undefined || file.size === null ? {} : { size: Number(file.size) })
  }
}

/** Array de archivos normalizados a partir de un objeto, un array o null. */
export function normalizeFiles(value) {
  if (!value) return []
  return (Array.isArray(value) ? value : [value])
    .filter((file) => file && typeof file === 'object')
    .map(normalizeFile)
}

/** Lee un `File` como data URL base64 (sólo en el navegador). */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (typeof FileReader === 'undefined') {
      reject(new Error('fileToDataUrl requires a browser environment'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error || new Error('Could not read the file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Guarda una copia del archivo donde el usuario elija.
 *
 * Con File System Access (`showSaveFilePicker`) abre el diálogo del sistema y
 * escribe el contenido con el nombre sugerido (el nombre almacenado del
 * archivo). Sin ese soporte descarga con el mecanismo habitual del navegador.
 * Devuelve `true` si se guardó la copia y `false` si se canceló o no hay `url`.
 */
export async function saveFileCopy(file = {}, options = {}) {
  const url = String(file?.url || '')
  if (!url) return false

  const name = String(options.name || file?.name || 'archivo')
  const picker = typeof window !== 'undefined' ? window.showSaveFilePicker : undefined

  if (typeof picker === 'function') {
    try {
      const handle = await picker({ suggestedName: name })
      const writable = await handle.createWritable()
      const blob = await (await fetch(url)).blob()
      await writable.write(blob)
      await writable.close()
      return true
    } catch (error) {
      if (error?.name === 'AbortError') return false
    }
  }

  if (typeof document === 'undefined') return false
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  return true
}

/** URL de vista previa de un `File` (blob:) o '' si el entorno no la soporta. */
export function createObjectUrl(file) {
  try {
    return typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
      ? URL.createObjectURL(file)
      : ''
  } catch {
    return ''
  }
}
