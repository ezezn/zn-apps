import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ZnApp from '../layout/ZnApp.vue'
import ZnCard from '../containers/ZnCard.vue'
import { createColorScheme } from '../../theme/colorScheme.js'
import { SCHEME_VARIANTS } from '../../theme/scheme.js'

describe('ZnApp Component', () => {
  beforeEach(() => {
    document.body.className = ''
  })

  afterEach(() => {
    document.body.className = ''
  })

  it('aplica tema claro cuando mode="light"', async () => {
    const wrapper = mount(ZnApp, {
      props: { mode: 'light' },
      slots: { default: '<div class="content">App</div>' }
    })

    expect(wrapper.classes()).toContain('zn-theme-light')
    expect(document.body.classList.contains('zn-theme-light')).toBe(true)
    wrapper.unmount()
  })

  it('aplica tema oscuro cuando mode="dark"', async () => {
    const wrapper = mount(ZnApp, {
      props: { mode: 'dark' }
    })

    expect(wrapper.classes()).toContain('zn-theme-dark')
    expect(document.body.classList.contains('zn-theme-dark')).toBe(true)
    wrapper.unmount()
  })

  it('reacciona a cambios reactivos en la prop mode', async () => {
    const wrapper = mount(ZnApp, {
      props: { mode: 'light' }
    })

    expect(wrapper.classes()).toContain('zn-theme-light')
    expect(document.body.classList.contains('zn-theme-light')).toBe(true)

    await wrapper.setProps({ mode: 'dark' })

    expect(wrapper.classes()).toContain('zn-theme-dark')
    expect(document.body.classList.contains('zn-theme-dark')).toBe(true)
    expect(document.body.classList.contains('zn-theme-light')).toBe(false)

    wrapper.unmount()
  })

  it('no duplica la paleta por defecto (usa los tokens de global.css)', () => {
    const wrapper = mount(ZnApp, { props: { mode: 'light' } })

    expect(wrapper.element.getAttribute('style')).toBeFalsy()
    wrapper.unmount()
  })

  it('genera el esquema global desde un color semilla', () => {
    const wrapper = mount(ZnApp, { props: { mode: 'light', color: '#00897B' } })
    const scheme = createColorScheme('#00897B')

    expect(wrapper.element.style.getPropertyValue('--md-primary')).toBe(scheme.primary)
    expect(wrapper.element.style.getPropertyValue('--md-surface')).toBe(scheme.surface)
    wrapper.unmount()
  })

  it('permite un esquema semántico como tema raíz', () => {
    const wrapper = mount(ZnApp, { props: { mode: 'light', scheme: 'success' } })
    const scheme = createColorScheme(SCHEME_VARIANTS.success)

    expect(wrapper.element.style.getPropertyValue('--md-primary')).toBe(scheme.primary)
    wrapper.unmount()
  })

  it('publica semillas semánticas personalizadas a los componentes', () => {
    const wrapper = mount(ZnApp, {
      props: { mode: 'light', schemes: { success: '#00897B' } },
      slots: { default: '<ZnCard scheme="success" />' },
      global: { components: { ZnCard } }
    })
    const scheme = createColorScheme('#00897B')
    const card = wrapper.findComponent(ZnCard)

    expect(card.element.style.getPropertyValue('--md-surface')).toBe(scheme.primaryContainer)
    expect(wrapper.element.style.getPropertyValue('--md-success')).toBe(scheme.success)
    wrapper.unmount()
  })

  it('limpia las clases de tema del body al desmontarse', () => {
    const wrapper = mount(ZnApp, {
      props: { mode: 'dark' }
    })
    expect(document.body.classList.contains('zn-theme-dark')).toBe(true)

    wrapper.unmount()
    expect(document.body.classList.contains('zn-theme-dark')).toBe(false)
  })
})
