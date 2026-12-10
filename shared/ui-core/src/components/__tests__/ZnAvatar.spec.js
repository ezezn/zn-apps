import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import ZnAvatar from '../media/ZnAvatar.vue'

const IMAGE = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4='

describe('ZnAvatar', () => {
  it('muestra la imagen con la src recibida (URL o base64)', () => {
    const wrapper = mount(ZnAvatar, { props: { src: IMAGE, alt: 'Ada' } })

    const image = wrapper.find('.zn-avatar__image')
    expect(image.exists()).toBe(true)
    expect(image.attributes('src')).toBe(IMAGE)
    expect(image.attributes('alt')).toBe('Ada')
  })

  it('usa la forma circular por defecto', () => {
    const wrapper = mount(ZnAvatar, { props: { src: IMAGE } })

    expect(wrapper.classes()).toContain('zn-avatar--circular')
  })

  it.each(['circular', 'rounded', 'square'])('aplica la forma %s', (shape) => {
    const wrapper = mount(ZnAvatar, { props: { src: IMAGE, shape } })

    expect(wrapper.classes()).toContain(`zn-avatar--${shape}`)
  })

  it('acepta size numérico y en cualquier unidad CSS', () => {
    const wrapper = mount(ZnAvatar, { props: { src: IMAGE, size: 64 } })

    expect(wrapper.element.style.width).toBe('64px')
    expect(wrapper.element.style.height).toBe('64px')

    const cssWrapper = mount(ZnAvatar, { props: { src: IMAGE, size: '3rem' } })
    expect(cssWrapper.element.style.width).toBe('3rem')
  })

  it('muestra el icono de reserva si no hay src', () => {
    const wrapper = mount(ZnAvatar)

    expect(wrapper.find('.zn-avatar__image').exists()).toBe(false)
    expect(wrapper.find('.zn-avatar__fallback').exists()).toBe(true)
  })

  it('muestra el slot de reserva si la imagen falla', async () => {
    const wrapper = mount(ZnAvatar, {
      props: { src: 'https://example.test/missing.png' },
      slots: { fallback: () => h('span', { class: 'custom-fallback' }, 'AB') }
    })

    await wrapper.find('.zn-avatar__image').trigger('error')

    expect(wrapper.find('.zn-avatar__image').exists()).toBe(false)
    expect(wrapper.find('.custom-fallback').text()).toBe('AB')
  })
})
