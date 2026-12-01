import { afterEach, describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ZnCard from '../containers/ZnCard.vue'
import { createColorScheme } from '../../theme/colorScheme.js'
import { SCHEME_VARIANTS } from '../../theme/scheme.js'
import { refreshThemeMode } from '../../composables/useThemeMode.js'

describe('ZnCard Component', () => {
  it('renderiza con variante filled por defecto', () => {
    const wrapper = mount(ZnCard, {
      props: { title: 'Tarjeta Demo' },
      slots: { default: '<p>Cuerpo</p>' }
    })
    expect(wrapper.classes()).toContain('zn-card--filled')
    expect(wrapper.find('.zn-card__title').text()).toBe('Tarjeta Demo')
    expect(wrapper.text()).toContain('Cuerpo')
  })

  it('aplica las clases elevated y outlined correctamente', () => {
    const elevated = mount(ZnCard, { props: { variant: 'elevated' } })
    expect(elevated.classes()).toContain('zn-card--elevated')

    const outlined = mount(ZnCard, { props: { variant: 'outlined' } })
    expect(outlined.classes()).toContain('zn-card--outlined')
  })

  it('soporta imagen en cabecera con estilo de fondo', () => {
    const wrapper = mount(ZnCard, {
      props: {
        title: 'Con Imagen',
        image: 'https://example.com/cover.jpg',
        imageVariant: 'header'
      }
    })
    const header = wrapper.find('.zn-card__header')
    expect(header.classes()).toContain('zn-card__header--has-image')
    expect(header.attributes('style')).toContain('https://example.com/cover.jpg')
  })

  it('genera un esquema dinámico a partir de scheme', () => {
    const wrapper = mount(ZnCard, { props: { scheme: 'success' } })
    const scheme = createColorScheme(SCHEME_VARIANTS.success)

    expect(wrapper.classes()).toContain('zn-card--dynamic')
    expect(wrapper.element.style.getPropertyValue('--md-surface')).toBe(scheme.primaryContainer)
    expect(wrapper.element.style.getPropertyValue('--md-on-surface')).toBe(
      scheme.onPrimaryContainer
    )
  })

  it('genera un esquema dinámico a partir de un color custom', () => {
    const wrapper = mount(ZnCard, { props: { color: '#B3261E' } })
    const scheme = createColorScheme('#B3261E')

    expect(wrapper.classes()).toContain('zn-card--dynamic')
    expect(wrapper.element.style.getPropertyValue('--md-primary')).toBe(scheme.primary)
    expect(wrapper.element.style.getPropertyValue('--md-surface')).toBe(scheme.primaryContainer)
  })

  it('usa la superficie teñida en variantes elevada y outlined', () => {
    const wrapper = mount(ZnCard, { props: { variant: 'elevated', color: '#2E7D32' } })
    const scheme = createColorScheme('#2E7D32')

    expect(wrapper.element.style.getPropertyValue('--md-surface')).toBe(scheme.surfaceContainer)
    expect(wrapper.element.style.getPropertyValue('--md-on-surface')).toBe(scheme.onSurface)
  })

  it('recalcula el esquema al cambiar el tema a oscuro', () => {
    document.body.classList.add('zn-theme-dark')
    refreshThemeMode()

    const wrapper = mount(ZnCard, { props: { scheme: 'success' } })
    const scheme = createColorScheme(SCHEME_VARIANTS.success, { mode: 'dark' })

    expect(wrapper.element.style.getPropertyValue('--md-surface')).toBe(scheme.primaryContainer)
    expect(wrapper.element.style.getPropertyValue('--md-on-surface')).toBe(
      scheme.onPrimaryContainer
    )
  })

  afterEach(() => {
    document.body.classList.remove('zn-theme-dark', 'zn-theme-light', 'dark-theme')
    refreshThemeMode()
  })

  it('soporta imagen de fondo completo con clase zn-card--full-image', () => {
    const wrapper = mount(ZnCard, {
      props: {
        title: 'Full Image',
        image: 'https://example.com/bg.jpg',
        imageVariant: 'full'
      }
    })
    expect(wrapper.classes()).toContain('zn-card--full-image')
    expect(wrapper.attributes('style')).toContain('https://example.com/bg.jpg')
    expect(wrapper.find('.zn-card__scrim-full').exists()).toBe(true)
  })
})
