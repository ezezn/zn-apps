import { describe, it, expect } from 'vitest'
import {
  AVATAR_PRESETS,
  DEFAULT_AVATAR_PRESET,
  avatarSizeValue,
  dataUrlBytes,
  downscaleImage,
  downscaleImageFile,
  downscaleImageUrl
} from '../avatar.js'

describe('avatarSizeValue', () => {
  it('resuelve los presets con los tamaños de PWA y avatares', () => {
    expect(AVATAR_PRESETS.thumb).toBe(48)
    expect(AVATAR_PRESETS.pwa).toBe(512)
    expect(avatarSizeValue('small')).toBe(AVATAR_PRESETS.small)
    expect(avatarSizeValue('large')).toBe(AVATAR_PRESETS.large)
  })

  it('usa el preset por defecto cuando no se indica tamaño o es desconocido', () => {
    expect(avatarSizeValue()).toBe(AVATAR_PRESETS[DEFAULT_AVATAR_PRESET])
    expect(avatarSizeValue('unknown')).toBe(AVATAR_PRESETS[DEFAULT_AVATAR_PRESET])
  })

  it('acepta px numéricos, redondeados y con mínimo 1', () => {
    expect(avatarSizeValue(120.6)).toBe(121)
    expect(avatarSizeValue(0)).toBe(1)
  })
})

describe('dataUrlBytes', () => {
  it('estima el peso del base64 descontando el padding', () => {
    expect(dataUrlBytes('data:image/png;base64,QUJD')).toBe(3)
    expect(dataUrlBytes('data:image/png;base64,QQ==')).toBe(1)
    expect(dataUrlBytes('data:image/png;base64,')).toBe(0)
  })
})

describe('downscaleImage', () => {
  it('rechaza una fuente vacía', async () => {
    await expect(downscaleImage('')).rejects.toThrow(/image source/)
  })

  it('expone los alias de URL y de archivo', () => {
    expect(downscaleImageUrl).toBe(downscaleImage)
    expect(downscaleImageFile).toBe(downscaleImage)
  })
})
