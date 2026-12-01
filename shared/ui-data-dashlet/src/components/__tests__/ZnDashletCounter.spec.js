import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { ZnCard } from '@zn-apps/ui-core'
import ZnDashletCounter from '../ZnDashletCounter.vue'

describe('ZnDashletCounter', () => {
  it('renders with default props', () => {
    const wrapper = mount(ZnDashletCounter)
    expect(wrapper.find('.zn-dashlet').exists()).toBe(true)
    expect(wrapper.find('.zn-dashlet-counter__value').exists()).toBe(true)
  })

  it('renders the value correctly', () => {
    const wrapper = mount(ZnDashletCounter, { props: { value: 42 } })
    expect(wrapper.find('.zn-dashlet-counter__value').text()).toBe('42')
  })

  it('renders the label correctly', () => {
    const wrapper = mount(ZnDashletCounter, { props: { label: 'Ventas' } })
    expect(wrapper.find('.zn-dashlet-counter__label').text()).toBe('Ventas')
  })

  it('renders the subtitle correctly', () => {
    const wrapper = mount(ZnDashletCounter, {
      props: { value: 100, label: 'Ventas', subtitle: 'Este mes' }
    })
    expect(wrapper.find('.zn-dashlet-counter__subtitle').text()).toBe('Este mes')
  })

  it('renders without subtitle when not provided', () => {
    const wrapper = mount(ZnDashletCounter, { props: { value: 50, label: 'Usuarios' } })
    expect(wrapper.find('.zn-dashlet-counter__subtitle').exists()).toBe(false)
  })

  it('renders the icon name from the icon prop', () => {
    const wrapper = mount(ZnDashletCounter)
    expect(wrapper.find('.zn-dashlet-counter__icon use').attributes('href')).toBe(
      '#zn-icon-filled-trending_up'
    )

    const custom = mount(ZnDashletCounter, { props: { icon: 'people' } })
    expect(custom.find('.zn-dashlet-counter__icon use').attributes('href')).toBe(
      '#zn-icon-filled-people'
    )
  })

  it('applies the correct variant', () => {
    const wrapper = mount(ZnDashletCounter, { props: { variant: 'success' } })
    expect(wrapper.find('.zn-dashlet--success').exists()).toBe(true)
  })

  it('uses a dynamic scheme when filled and the theme scheme when outlined', () => {
    const filled = mount(ZnDashletCounter, { props: { filled: true, variant: 'success' } })
    const filledCard = filled.findComponent(ZnCard)
    expect(filledCard.props('scheme')).toBe('success')
    expect(filledCard.attributes('style')).toContain('--md-surface')

    const outline = mount(ZnDashletCounter, { props: { filled: false, variant: 'success' } })
    const outlineCard = outline.findComponent(ZnCard)
    expect(outlineCard.props('scheme')).toBe('default')
    expect(outlineCard.classes()).not.toContain('zn-card--dynamic')
    expect(outlineCard.attributes('style')).not.toContain('--md-surface')
    expect(outlineCard.attributes('style')).toContain('background: transparent')
  })
})