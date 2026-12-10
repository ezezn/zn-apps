import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_FILE_ICON,
  extensionLabel,
  fileExtension,
  fileIcon,
  formatFileSize,
  isImageFile,
  matchesAccept,
  mimeFromName,
  normalizeFiles,
  saveFileCopy
} from '../files.js'

describe('fileExtension', () => {
  it('devuelve la extensión en minúsculas, sin punto', () => {
    expect(fileExtension('Informe.PDF')).toBe('pdf')
    expect(fileExtension('/tmp/fotos/playa.JPEG')).toBe('jpeg')
    expect(fileExtension('sin-extension')).toBe('')
    expect(fileExtension('.env')).toBe('')
  })
})

describe('mimeFromName', () => {
  it('infiere el MIME por la extensión', () => {
    expect(mimeFromName('foto.png')).toBe('image/png')
    expect(mimeFromName('notas.md')).toBe('text/markdown')
    expect(mimeFromName('raro.xyz')).toBe('')
  })
})

describe('fileIcon', () => {
  it('elige el icono por MIME y por extensión', () => {
    expect(fileIcon({ mimeType: 'image/png', name: 'a.png' })).toBe('image')
    expect(fileIcon({ mimeType: 'application/pdf', name: 'a.pdf' })).toBe('picture_as_pdf')
    expect(fileIcon({ name: 'planilla.xlsx' })).toBe('table_chart')
    expect(fileIcon({ name: 'backup.zip' })).toBe('folder_zip')
    expect(fileIcon({ name: 'raro.xyz' })).toBe(DEFAULT_FILE_ICON)
  })
})

describe('isImageFile', () => {
  it('detecta imágenes por MIME o por nombre', () => {
    expect(isImageFile({ mimeType: 'image/webp' })).toBe(true)
    expect(isImageFile({ name: 'retrato.jpeg' })).toBe(true)
    expect(isImageFile({ name: 'nota.txt' })).toBe(false)
  })
})

describe('matchesAccept', () => {
  it('acepta todo cuando el filtro está vacío', () => {
    expect(matchesAccept({ name: 'a.txt', mimeType: 'text/plain' })).toBe(true)
  })

  it('soporta comodines de tipo, extensiones y tipos exactos', () => {
    const image = { name: 'foto.png', mimeType: 'image/png' }
    const pdf = { name: 'doc.PDF', mimeType: 'application/pdf' }
    const text = { name: 'nota.txt', mimeType: 'text/plain' }

    expect(matchesAccept(image, 'image/*')).toBe(true)
    expect(matchesAccept(text, 'image/*')).toBe(false)
    expect(matchesAccept(pdf, '.pdf')).toBe(true)
    expect(matchesAccept(pdf, 'application/pdf')).toBe(true)
    expect(matchesAccept(text, 'image/*,.pdf')).toBe(false)
    expect(matchesAccept(image, 'image/*,.pdf')).toBe(true)
  })
})

describe('formatFileSize y extensionLabel', () => {
  it('resume tamaño y extensión', () => {
    expect(formatFileSize(512)).toBe('512 B')
    expect(formatFileSize(2048)).toBe('2.0 kB')
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB')
    expect(formatFileSize(0)).toBe('')
    expect(extensionLabel({ name: 'foto.webp' })).toBe('WEBP')
    expect(extensionLabel({ name: 'sin-extension' })).toBe('')
  })
})

describe('saveFileCopy', () => {
  afterEach(() => {
    delete window.showSaveFilePicker
    vi.unstubAllGlobals()
  })

  it('no hace nada sin url', async () => {
    await expect(saveFileCopy({ name: 'a.pdf' })).resolves.toBe(false)
  })

  it('escribe la copia con el nombre del archivo cuando el navegador lo permite', async () => {
    const write = vi.fn()
    const close = vi.fn()
    const picker = vi.fn(async () => ({ createWritable: async () => ({ write, close }) }))
    window.showSaveFilePicker = picker
    vi.stubGlobal('fetch', async () => ({ blob: async () => new Blob(['x']) }))

    await expect(
      saveFileCopy({ url: 'https://x/a.pdf', name: 'Informe.pdf' })
    ).resolves.toBe(true)

    expect(picker).toHaveBeenCalledWith({ suggestedName: 'Informe.pdf' })
    expect(write).toHaveBeenCalledOnce()
    expect(close).toHaveBeenCalledOnce()
  })

  it('devuelve false cuando el usuario cancela el diálogo', async () => {
    window.showSaveFilePicker = vi.fn(async () => {
      const error = new Error('cancelled')
      error.name = 'AbortError'
      throw error
    })

    await expect(saveFileCopy({ url: 'https://x/a.pdf', name: 'a.pdf' })).resolves.toBe(false)
  })

  it('usa la descarga del navegador sin File System Access', async () => {
    const clicks = []
    const original = document.createElement.bind(document)
    const create = vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const element = original(tag)
      if (tag === 'a') {
        element.click = vi.fn()
        clicks.push(element)
      }
      return element
    })

    await expect(
      saveFileCopy({ url: 'https://x/a.pdf', name: 'Informe.pdf' })
    ).resolves.toBe(true)

    expect(clicks).toHaveLength(1)
    expect(clicks[0].download).toBe('Informe.pdf')
    expect(clicks[0].getAttribute('href')).toBe('https://x/a.pdf')
    expect(clicks[0].click).toHaveBeenCalledOnce()
    create.mockRestore()
  })
})

describe('normalizeFiles', () => {
  it('normaliza un objeto, un array o null', () => {
    expect(normalizeFiles(null)).toEqual([])
    expect(normalizeFiles({ name: 'a.pdf' })).toEqual([
      { url: '', mimeType: 'application/pdf', name: 'a.pdf' }
    ])
    expect(
      normalizeFiles([
        { url: 'https://x/a.png', mimeType: 'image/png', name: 'a.png', size: 10 },
        { url: 'x.txt', name: 'x.txt' }
      ])
    ).toEqual([
      { url: 'https://x/a.png', mimeType: 'image/png', name: 'a.png', size: 10 },
      { url: 'x.txt', mimeType: 'text/plain', name: 'x.txt' }
    ])
  })
})
