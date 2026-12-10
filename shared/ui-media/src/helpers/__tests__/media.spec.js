import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  CropShapes,
  clampCropOffsets,
  clampPan,
  containSize,
  coverScale,
  createCropPlan,
  exportCroppedImage,
  normalizeImages,
  traceShape
} from '../media.js'

describe('normalizeImages', () => {
  it('accepts a single string, objects and arrays', () => {
    expect(normalizeImages('a.png')).toEqual([{ url: 'a.png', alt: '', name: '' }])
    expect(normalizeImages({ url: 'b.png', name: 'B' })).toEqual([
      { url: 'b.png', alt: 'B', name: 'B' }
    ])
    expect(
      normalizeImages([{ src: 'c.png', alt: 'C' }, { alt: 'sin url' }, 'd.png'])
    ).toEqual([
      { url: 'c.png', alt: 'C', name: '' },
      { url: 'd.png', alt: '', name: '' }
    ])
  })

  it('returns an empty list for empty values', () => {
    expect(normalizeImages(null)).toEqual([])
    expect(normalizeImages([])).toEqual([])
  })
})

describe('containSize / coverScale', () => {
  it('fits the image inside the box keeping the ratio', () => {
    expect(
      containSize({ naturalWidth: 400, naturalHeight: 200, boxWidth: 100, boxHeight: 100 })
    ).toEqual({ width: 100, height: 50 })
  })

  it('returns zeros without measurements', () => {
    expect(containSize({ naturalWidth: 0, naturalHeight: 0, boxWidth: 10, boxHeight: 10 })).toEqual({
      width: 0,
      height: 0
    })
  })

  it('covers the frame with the larger ratio', () => {
    expect(
      coverScale({ naturalWidth: 400, naturalHeight: 200, frameWidth: 100, frameHeight: 100 })
    ).toBe(0.5)
  })
})

describe('clampPan', () => {
  it('clamps to half of the overflow', () => {
    expect(
      clampPan({
        offsetX: 500,
        offsetY: -500,
        contentWidth: 100,
        contentHeight: 100,
        boxWidth: 100,
        boxHeight: 100,
        zoom: 2
      })
    ).toEqual({ offsetX: 50, offsetY: -50 })
  })

  it('keeps the content centered when it fits', () => {
    expect(
      clampPan({
        offsetX: 30,
        offsetY: -30,
        contentWidth: 100,
        contentHeight: 100,
        boxWidth: 200,
        boxHeight: 200,
        zoom: 0.5
      })
    ).toEqual({ offsetX: 0, offsetY: 0 })
  })
})

describe('clampCropOffsets', () => {
  it('never leaves an empty edge', () => {
    expect(
      clampCropOffsets({
        offsetX: 40,
        offsetY: -400,
        imageWidth: 200,
        imageHeight: 200,
        scale: 1,
        frameWidth: 100,
        frameHeight: 100
      })
    ).toEqual({ offsetX: 0, offsetY: -100 })
  })
})

describe('createCropPlan', () => {
  it('maps the frame state to canvas pixels', () => {
    const plan = createCropPlan({
      naturalWidth: 200,
      naturalHeight: 100,
      frameWidth: 100,
      frameHeight: 100,
      zoom: 2,
      offsetX: -50,
      offsetY: -25,
      outputWidth: 200
    })

    expect(plan).toMatchObject({
      outputWidth: 200,
      outputHeight: 200,
      scale: 2,
      offsetX: -50,
      offsetY: -25,
      dx: -100,
      dy: -50,
      dw: 800,
      dh: 400
    })
  })

  it('returns null without measurements', () => {
    expect(createCropPlan({ naturalWidth: 0, naturalHeight: 0 })).toBeNull()
  })
})

describe('traceShape', () => {
  function fakeContext() {
    return {
      beginPath: vi.fn(),
      rect: vi.fn(),
      ellipse: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      closePath: vi.fn()
    }
  }

  it('traces a rectangle', () => {
    const ctx = fakeContext()
    traceShape(ctx, { shape: CropShapes.RECT, width: 10, height: 10 })
    expect(ctx.rect).toHaveBeenCalledWith(0, 0, 10, 10)
  })

  it('traces a circle as an ellipse', () => {
    const ctx = fakeContext()
    traceShape(ctx, { shape: CropShapes.CIRCLE, width: 10, height: 20 })
    expect(ctx.ellipse).toHaveBeenCalledWith(5, 10, 5, 10, 0, 0, Math.PI * 2)
  })

  it('traces a rounded rectangle with a quadratic radius', () => {
    const ctx = fakeContext()
    traceShape(ctx, { shape: CropShapes.ROUNDED, width: 100, height: 100 })
    expect(ctx.quadraticCurveTo).toHaveBeenCalledTimes(4)
    expect(ctx.closePath).toHaveBeenCalled()
  })
})

describe('exportCroppedImage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('draws the plan and returns the data URL', async () => {
    const ctx = {
      clearRect: vi.fn(),
      save: vi.fn(),
      beginPath: vi.fn(),
      rect: vi.fn(),
      ellipse: vi.fn(),
      clip: vi.fn(),
      drawImage: vi.fn(),
      restore: vi.fn(),
      imageSmoothingEnabled: false,
      imageSmoothingQuality: ''
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAA')
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) =>
      callback(new Blob(['x'], { type: 'image/png' }))
    )

    const plan = createCropPlan({
      naturalWidth: 200,
      naturalHeight: 100,
      frameWidth: 100,
      frameHeight: 100,
      outputWidth: 64
    })
    const image = document.createElement('img')
    const result = await exportCroppedImage({ image, plan, shape: CropShapes.CIRCLE })

    expect(ctx.drawImage).toHaveBeenCalledWith(image, plan.dx, plan.dy, plan.dw, plan.dh)
    expect(result).toMatchObject({
      dataUrl: 'data:image/png;base64,AAA',
      width: 64,
      height: 64,
      shape: CropShapes.CIRCLE,
      mimeType: 'image/png'
    })
    expect(result.blob).toBeInstanceOf(Blob)
  })

  it('returns null without a plan or context', async () => {
    expect(await exportCroppedImage({ image: {}, plan: null })).toBeNull()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const plan = createCropPlan({
      naturalWidth: 10,
      naturalHeight: 10,
      frameWidth: 10,
      frameHeight: 10
    })
    expect(await exportCroppedImage({ image: document.createElement('img'), plan })).toBeNull()
  })
})
