import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import ZnList from '../containers/ZnList.vue'
import ZnListItem from '../containers/ZnListItem.vue'
import ZnButton from '../controls/ZnButton.vue'

const avatar = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4='

function mountList(slot) {
  return mount(ZnList, { slots: { default: slot } })
}

describe('ZnList', () => {
  it('renderiza una lista semántica y divide los elementos', () => {
    const wrapper = mountList([
      h(ZnListItem, { label: 'Uno' }),
      h(ZnListItem, { label: 'Dos' })
    ])

    expect(wrapper.element.tagName).toBe('UL')
    expect(wrapper.element.getAttribute('role')).toBe('list')
    expect(wrapper.findAll('.zn-list-item')).toHaveLength(2)
    expect(wrapper.classes()).not.toContain('zn-list--divided')

    const divided = mount(ZnList, {
      props: { divided: true },
      slots: { default: () => h(ZnListItem, { label: 'Uno' }) }
    })
    expect(divided.classes()).toContain('zn-list--divided')
  })

  it('propaga condensed a sus elementos y cada item puede sobrescribirlo', () => {
    const wrapper = mount(ZnList, {
      props: { condensed: true },
      slots: {
        default: () => [
          h(ZnListItem, { label: 'Uno' }),
          h(ZnListItem, { label: 'Dos', condensed: false })
        ]
      }
    })

    const items = wrapper.findAll('.zn-list-item')
    expect(items[0].classes()).toContain('zn-list-item--condensed')
    expect(items[1].classes()).not.toContain('zn-list-item--condensed')
  })

  it('acepta un tag y un rol alternativos para el menú de un select', () => {
    const wrapper = mount(ZnList, {
      props: { tag: 'div', role: 'listbox' },
      slots: { default: () => h(ZnListItem, { label: 'Uno' }) }
    })

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.element.getAttribute('role')).toBe('listbox')
  })
})

describe('ZnListItem', () => {
  it('compone etiqueta, texto de apoyo, texto inicial y texto final', () => {
    const wrapper = mount(ZnListItem, {
      props: {
        label: 'Café',
        supportingText: 'Hoy',
        leadingText: '09:30',
        trailingText: '-$4,00'
      }
    })

    expect(wrapper.element.tagName).toBe('LI')
    expect(wrapper.find('.zn-list-item__label').text()).toBe('Café')
    expect(wrapper.find('.zn-list-item__supporting').text()).toBe('Hoy')
    expect(wrapper.find('.zn-list-item__leading-text').text()).toBe('09:30')
    expect(wrapper.find('.zn-list-item__trailing').text()).toBe('-$4,00')
    expect(wrapper.classes()).toContain('zn-list-item--2-line')
  })

  it('muestra un avatar circular de 40px en la zona inicial', () => {
    const wrapper = mount(ZnListItem, { props: { label: 'Ada', avatar } })

    const image = wrapper.find('.zn-list-item__leading img')
    expect(image.exists()).toBe(true)
    expect(image.attributes('src')).toBe(avatar)
    expect(wrapper.find('.zn-list-item__leading .zn-avatar').classes()).toContain(
      'zn-avatar--circular'
    )
  })

  it('la acción no dispara el click del elemento', async () => {
    let clicks = 0
    const wrapper = mount(ZnListItem, {
      props: { label: 'Ada', clickable: true },
      attrs: { onClick: () => { clicks += 1 } },
      slots: {
        action: () => h(ZnButton, { variant: 'text' }, () => 'Editar')
      }
    })

    await wrapper.find('.zn-list-item__action button').trigger('click')
    expect(clicks).toBe(0)

    await wrapper.trigger('click')
    expect(clicks).toBe(1)
  })

  it('es enfocable y se activa con Enter o Espacio cuando es clickable', async () => {
    let clicks = 0
    const wrapper = mount(ZnListItem, {
      props: { label: 'Abrir', clickable: true },
      attrs: { onClick: () => { clicks += 1 } }
    })

    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(wrapper.attributes('role')).toBe('button')

    await wrapper.trigger('keydown', { key: 'Enter' })
    await wrapper.trigger('keydown', { key: ' ' })
    expect(clicks).toBe(2)
  })

  it('marca el estado seleccionado y deshabilitado', () => {
    const wrapper = mount(ZnListItem, {
      props: { label: 'Ada', selected: true, disabled: true }
    })

    expect(wrapper.classes()).toContain('zn-list-item--selected')
    expect(wrapper.classes()).toContain('zn-list-item--disabled')
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('muestra la caja de selección marcada para menús multiopción', () => {
    const wrapper = mount(ZnListItem, {
      props: { label: 'Ada', checkbox: true, checked: true }
    })

    const box = wrapper.find('.zn-list-item__checkbox')
    expect(box.exists()).toBe(true)
    expect(box.classes()).toContain('zn-list-item__checkbox--checked')
  })
})
