import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ZnScheme from '../containers/ZnScheme.vue'
import { createColorScheme } from '../../theme/colorScheme.js'
import { SCHEME_VARIANTS } from '../../theme/scheme.js'

describe('ZnScheme', () => {
  it('publica los tokens del esquema en la cascada', () => {
    const wrapper = mount(ZnScheme, {
      props: { scheme: 'success' },
      slots: { default: '<button>Guardar</button>' }
    })
    const scheme = createColorScheme(SCHEME_VARIANTS.success)

    expect(wrapper.classes()).toContain('zn-scheme')
    expect(wrapper.element.style.getPropertyValue('--md-primary')).toBe(scheme.primary)
    expect(wrapper.element.style.getPropertyValue('--md-surface')).toBe(scheme.surfaceContainer)
    expect(wrapper.find('button').exists()).toBe(true)
  })

  it('usa el contenedor del color custom y puede pintar la superficie', () => {
    const wrapper = mount(ZnScheme, {
      props: { color: '#B3261E', decoration: 'container', surface: true }
    })
    const scheme = createColorScheme('#B3261E')

    expect(wrapper.element.style.getPropertyValue('--md-surface')).toBe(scheme.primaryContainer)
    expect(wrapper.classes()).toContain('zn-scheme--container')
    expect(wrapper.classes()).toContain('zn-scheme--surface')
  })

  it('no genera variables con el esquema default', () => {
    const wrapper = mount(ZnScheme)

    expect(wrapper.element.getAttribute('style')).toBeFalsy()
  })
})
