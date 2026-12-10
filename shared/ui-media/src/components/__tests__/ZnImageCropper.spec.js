import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ZnImageCropper from '../ZnImageCropper.vue'

async function mountCropper(props = {}) {
  const wrapper = mount(ZnImageCropper, {
    props: { src: 'photo.png', ...props },
    attachTo: document.body
  })

  const frame = wrapper.find('.zn-image-cropper__frame').element
  frame.getBoundingClientRect = () => ({ width: 200, height: 200, top: 0, left: 0 })

  const image = wrapper.find('img').element
  Object.defineProperty(image, 'naturalWidth', { configurable: true, value: 400 })
  Object.defineProperty(image, 'naturalHeight', { configurable: true, value: 300 })
  await wrapper.find('img').trigger('load')
  await wrapper.vm.$nextTick()
  await wrapper.vm.$nextTick()

  return wrapper
}

function stubCanvas() {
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
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) => callback(null))
  return ctx
}

describe('ZnImageCropper', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('centers the image covering the frame', async () => {
    const wrapper = await mountCropper()
    expect(wrapper.vm.zoom).toBe(1)

    const style = wrapper.find('img').attributes('style')
    // 400×300 into a 200×200 frame → cover scale 2/3, image 266.67×200 centered.
    expect(style).toContain('scale(0.6667)')
    wrapper.unmount()
  })

  it('zooms in around the frame center and resets', async () => {
    const wrapper = await mountCropper()

    wrapper.vm.zoomIn()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.zoom).toBe(1.2)
    expect(wrapper.find('img').attributes('style')).toContain('scale(0.8)')

    wrapper.vm.reset()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.zoom).toBe(1)
    wrapper.unmount()
  })

  it('switches the crop shape and emits it', async () => {
    const wrapper = await mountCropper()
    const shapes = wrapper.findAll('.zn-image-cropper__shape')
    expect(shapes).toHaveLength(3)

    await shapes[2].trigger('click')
    expect(wrapper.emitted('update:shape')?.[0]).toEqual(['circle'])
    expect(wrapper.classes()).toContain('zn-image-cropper--circle')
    expect(shapes[2].attributes('aria-pressed')).toBe('true')
    wrapper.unmount()
  })

  it('hides the shape selector when a single shape is allowed', async () => {
    const wrapper = await mountCropper({ shapes: ['circle'], shape: 'circle' })
    expect(wrapper.find('.zn-image-cropper__shapes').exists()).toBe(false)
    wrapper.unmount()
  })

  it('exports the crop as a data URL and emits crop/save', async () => {
    const ctx = stubCanvas()
    const wrapper = await mountCropper({ outputWidth: 128, shape: 'circle', shapes: ['circle'] })

    const result = await wrapper.vm.crop()
    expect(result).toMatchObject({ dataUrl: 'data:image/png;base64,AAA', width: 128, height: 128 })
    expect(ctx.drawImage).toHaveBeenCalled()
    expect(ctx.ellipse).toHaveBeenCalled()
    expect(wrapper.emitted('crop')?.[0]?.[0]).toMatchObject({ dataUrl: result.dataUrl })

    await wrapper.vm.save()
    expect(wrapper.emitted('save')?.[0]?.[0]).toMatchObject({ dataUrl: result.dataUrl })
    wrapper.unmount()
  })

  it('does not crop before the image loads', async () => {
    const wrapper = mount(ZnImageCropper, { props: { src: 'photo.png' } })
    expect(await wrapper.vm.crop()).toBeNull()
    expect(wrapper.emitted('crop')).toBeUndefined()
    wrapper.unmount()
  })
})
