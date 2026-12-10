import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import ZnSwiper from '../ZnSwiper.vue'

function slides(count = 5) {
  return Array.from({ length: count }, (_, index) => h('div', { class: 'demo-slide' }, `Slide ${index + 1}`))
}

async function mountSwiper(props = {}, count = 5) {
  const wrapper = mount(ZnSwiper, {
    props,
    slots: { default: () => slides(count) }
  })
  await nextTick()
  return wrapper
}

afterEach(() => {
  vi.useRealTimers()
})

describe('ZnSwiper', () => {
  it('renders each direct child of the default slot as a slide', async () => {
    const wrapper = await mountSwiper()

    const rendered = wrapper.findAll('.zn-swiper__track > *')
    expect(rendered).toHaveLength(5)
    expect(rendered[0].text()).toBe('Slide 1')
    expect(wrapper.findAll('.demo-slide')).toHaveLength(5)
  })

  it('renders one indicator per page using perView', async () => {
    const wrapper = await mountSwiper({ perView: 2 })

    expect(wrapper.findAll('.zn-swiper__indicator')).toHaveLength(3)
  })

  it('uses pages of one slide by default', async () => {
    const wrapper = await mountSwiper()

    expect(wrapper.findAll('.zn-swiper__indicator')).toHaveLength(5)
  })

  it('renders lines when indicatorVariant is lines', async () => {
    const wrapper = await mountSwiper({ indicatorVariant: 'lines' })

    expect(wrapper.classes()).toContain('zn-swiper--lines')
    expect(wrapper.findAll('.zn-swiper__indicator-bar')).toHaveLength(5)
  })

  it('reserves side margins for the arrows by default', async () => {
    const wrapper = await mountSwiper({ perView: 2 })

    expect(wrapper.classes()).toContain('zn-swiper--arrows-outside')
    expect(wrapper.find('.zn-swiper__arrow--next').exists()).toBe(true)
  })

  it('places the arrows over the content when arrowPlacement is overlay', async () => {
    const wrapper = await mountSwiper({ perView: 2, arrowPlacement: 'overlay' })

    expect(wrapper.classes()).toContain('zn-swiper--arrows-overlay')
  })

  it('applies the arrowVariant to the prev and next buttons', async () => {
    const wrapper = await mountSwiper({ perView: 2, arrowVariant: 'tonal' })

    const next = wrapper.find('.zn-swiper__arrow--next')
    expect(next.classes()).toContain('zn-button--tonal')
    expect(next.classes()).not.toContain('zn-button--elevated')

    wrapper.vm.goTo(1)
    await wrapper.vm.$nextTick()

    const prev = wrapper.find('.zn-swiper__arrow--prev')
    expect(prev.classes()).toContain('zn-button--tonal')
  })

  it('can hide indicators and arrows', async () => {
    const wrapper = await mountSwiper({ indicators: false, arrows: false })

    expect(wrapper.find('.zn-swiper__indicators').exists()).toBe(false)
    expect(wrapper.find('.zn-swiper__arrow').exists()).toBe(false)
  })

  it('shows arrows except at the edges', async () => {
    const wrapper = await mountSwiper({ perView: 2 })
    const exposed = wrapper.vm

    expect(wrapper.find('.zn-swiper__arrow--prev').exists()).toBe(false)
    expect(wrapper.find('.zn-swiper__arrow--next').exists()).toBe(true)

    exposed.goTo(1)
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.zn-swiper__arrow--prev').exists()).toBe(true)
    expect(wrapper.find('.zn-swiper__arrow--next').exists()).toBe(true)

    exposed.goTo(2)
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.zn-swiper__arrow--next').exists()).toBe(false)
    expect(exposed.page).toBe(2)
  })

  it('navigates with next, prev and goTo clamped to the page range', async () => {
    const wrapper = await mountSwiper({ perView: 2 })
    const exposed = wrapper.vm

    exposed.prev()
    expect(exposed.page).toBe(0)

    exposed.next()
    expect(exposed.page).toBe(1)

    exposed.next()
    exposed.next()
    expect(exposed.page).toBe(2)
    expect(wrapper.emitted('change')).toEqual([[1], [2]])

    exposed.goTo(0)
    expect(exposed.page).toBe(0)
    expect(wrapper.findAll('.zn-swiper__indicator--active')).toHaveLength(1)
  })

  it('navigates with the keyboard arrow keys', async () => {
    const wrapper = await mountSwiper({ perView: 2 })
    const track = wrapper.find('.zn-swiper__track')

    await track.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.vm.page).toBe(1)

    await track.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.vm.page).toBe(0)
  })

  it('advances automatically and pauses on hover', async () => {
    vi.useFakeTimers()
    const wrapper = await mountSwiper({ perView: 2, autoplay: true, interval: 1000 })

    expect(wrapper.vm.page).toBe(0)

    await vi.advanceTimersByTimeAsync(1000)
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.page).toBe(1)

    await wrapper.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(3000)
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.page).toBe(1)

    await wrapper.trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(1000)
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.page).toBe(2)
  })

  it('wraps back to the first page when autoplay reaches the end', async () => {
    vi.useFakeTimers()
    const wrapper = await mountSwiper({ perView: 2, autoplay: true, interval: 1000 })

    await vi.advanceTimersByTimeAsync(1000)
    await vi.advanceTimersByTimeAsync(1000)
    expect(wrapper.vm.page).toBe(2)

    await vi.advanceTimersByTimeAsync(1000)
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.page).toBe(0)
  })

  it('starts at startPage', async () => {
    const wrapper = await mountSwiper({ perView: 2, startPage: 2 })

    expect(wrapper.vm.page).toBe(2)
    expect(wrapper.find('.zn-swiper__arrow--next').exists()).toBe(false)
  })

  it('exposes the page count and slide count', async () => {
    const wrapper = await mountSwiper({ perView: 3 })

    expect(wrapper.vm.slideCount).toBe(5)
    expect(wrapper.vm.pageCount).toBe(2)
  })

  it('uses aria labels for carousel, arrows and indicators', async () => {
    const wrapper = await mountSwiper({
      perView: 2,
      ariaLabel: 'Featured content',
      labels: { previous: 'Anterior', next: 'Siguiente', slide: 'Ir a la diapositiva' }
    })

    expect(wrapper.find('.zn-swiper__track').attributes('aria-label')).toBe('Featured content')
    expect(wrapper.find('.zn-swiper__arrow--next').attributes('aria-label')).toBe('Siguiente')
    expect(wrapper.findAll('.zn-swiper__indicator')[0].attributes('aria-label')).toBe(
      'Ir a la diapositiva 1'
    )
  })
})
