import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ZnImageViewer from '../ZnImageViewer.vue'

function mountViewer(props = {}) {
  return mount(ZnImageViewer, {
    props: { images: ['a.png', 'b.png', 'c.png'], ...props },
    attachTo: document.body
  })
}

describe('ZnImageViewer', () => {
  it('renders one image per entry and starts at the given index', () => {
    const wrapper = mountViewer({ index: 1 })
    expect(wrapper.findAll('img')).toHaveLength(3)
    expect(wrapper.vm.index).toBe(1)
    wrapper.unmount()
  })

  it('accepts objects and reports the initial index clamped to the list', () => {
    const wrapper = mountViewer({ images: [{ url: 'a.png', alt: 'A' }], index: 8 })
    expect(wrapper.vm.index).toBe(0)
    expect(wrapper.find('img').attributes('alt')).toBe('A')
    wrapper.unmount()
  })

  it('shows the empty state without images', () => {
    const wrapper = mountViewer({ images: [] })
    expect(wrapper.text()).toContain('No images')
    expect(wrapper.find('.zn-image-viewer__toolbar').exists()).toBe(false)
    wrapper.unmount()
  })

  it('zooms in, out and resets the active image', async () => {
    const wrapper = mountViewer()
    wrapper.vm.zoomIn()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.zoom).toBe(1.5)
    expect(wrapper.find('img').attributes('style')).toContain('scale(1.5)')
    expect(wrapper.text()).toContain('150%')

    wrapper.vm.resetZoom()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.zoom).toBe(1)
    wrapper.unmount()
  })

  it('navigates with the exposed methods and emits the index', async () => {
    const wrapper = mountViewer()
    wrapper.vm.next()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.index).toBe(1)
    expect(wrapper.emitted('update:index')?.[0]).toEqual([1])
    expect(wrapper.emitted('change')?.[0]).toEqual([1])

    wrapper.vm.zoomIn()
    await wrapper.vm.$nextTick()
    wrapper.vm.prev()
    await wrapper.vm.$nextTick()
    // Changing the image resets the zoom.
    expect(wrapper.vm.index).toBe(0)
    expect(wrapper.vm.zoom).toBe(1)
    wrapper.unmount()
  })

  it('zooms with the keyboard', async () => {
    const wrapper = mountViewer()
    await wrapper.trigger('keydown', { key: '+' })
    expect(wrapper.vm.zoom).toBe(1.5)
    await wrapper.trigger('keydown', { key: '0' })
    expect(wrapper.vm.zoom).toBe(1)
    wrapper.unmount()
  })

  it('falls back to the CSS fullscreen mode when the API is missing', async () => {
    const wrapper = mountViewer()
    wrapper.element.requestFullscreen = undefined

    await wrapper.vm.toggleFullscreen()
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.isFullscreen).toBe(true)
    expect(wrapper.classes()).toContain('zn-image-viewer--fullscreen')
    expect(wrapper.emitted('fullscreen')?.at(-1)).toEqual([true])

    await wrapper.vm.toggleFullscreen()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.isFullscreen).toBe(false)
    wrapper.unmount()
  })
})
