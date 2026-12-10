import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import { routes } from '../router/index.js'
import App from '../App.vue'
import ButtonsPage from '../views/ButtonsPage.vue'
import CardsPage from '../views/CardsPage.vue'
import SwitchesPage from '../views/SwitchesPage.vue'
import IconsPage from '../views/IconsPage.vue'
import LayoutPage from '../views/LayoutPage.vue'
import SectionsPage from '../views/SectionsPage.vue'
import ScreenPage from '../views/ScreenPage.vue'
import NavigationLayoutPage from '../views/NavigationLayoutPage.vue'
import LegacyPage from '../views/LegacyPage.vue'
import DialogsPage from '../views/DialogsPage.vue'
import TabsPage from '../views/TabsPage.vue'
import AboutPage from '../views/AboutPage.vue'
import SettingsPage from '../views/SettingsPage.vue'
import ColorSchemePage from '../views/ColorSchemePage.vue'
import PwaMetaPage from '../views/PwaMetaPage.vue'
import PwaInstallPage from '../views/PwaInstallPage.vue'
import DataCorePage from '../views/data/DataCorePage.vue'
import DataFormPage from '../views/data/DataFormPage.vue'
import DataViewPage from '../views/data/DataViewPage.vue'
import DataEditorPage from '../views/data/DataEditorPage.vue'
import DataGridPage from '../views/data/DataGridPage.vue'
import ChartsPage from '../views/data/ChartsPage.vue'
import ChartsDataPage from '../views/data/ChartsDataPage.vue'
import ChipPage from '../views/inputs/ChipPage.vue'
import CalendarMonthPage from '../views/calendar/MonthPage.vue'
import CalendarRangePage from '../views/calendar/RangePage.vue'
import CalendarWeekPage from '../views/calendar/WeekPage.vue'
import CalendarDayPage from '../views/calendar/DayPage.vue'
import SwiperPage from '../views/SwiperPage.vue'
import ListsPage from '../views/ListsPage.vue'
import FilesPage from '../views/FilesPage.vue'
import AvatarPage from '../views/AvatarPage.vue'
import ImageViewerPage from '../views/media/ImageViewerPage.vue'
import ImageCropperPage from '../views/media/ImageCropperPage.vue'

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes
  })
}

async function mountAt(path) {
  const router = createTestRouter()
  router.push(path)
  await router.isReady()

  const wrapper = mount(App, {
    global: {
      plugins: [router]
    }
  })
  return { wrapper, router }
}

function findGroupHeader(wrapper, label) {
  return wrapper
    .findAll('.nav-group-header')
    .find((node) => node.text().includes(label))
}

describe('Kitchensink App & Router', () => {
  it('renderiza la barra lateral con enlaces de navegación', async () => {
    const { wrapper } = await mountAt('/buttons')

    expect(wrapper.text()).toContain('ZnComponents Hub')
    expect(wrapper.text()).toContain('Buttons (ZnButton)')
    expect(wrapper.text()).toContain('Cards (ZnCard)')
    expect(wrapper.text()).toContain('Switches (ZnSwitch)')
    expect(wrapper.text()).toContain('Dialogs (ZnDialog)')
    expect(wrapper.text()).toContain('Icons (ZnIcon)')
    expect(wrapper.text()).toContain('Avatars (ZnAvatar)')
    expect(wrapper.text()).toContain('Files (ui-file)')
    expect(wrapper.text()).toContain('Lists (ZnList)')
    expect(wrapper.text()).toContain('Layout (ZnBox / ZnRow)')
    expect(wrapper.text()).toContain('Sections (ZnSection)')
    expect(wrapper.text()).toContain('Screens (ZnScreen)')
    expect(wrapper.text()).toContain('Tabs (ZnTabs)')
    expect(wrapper.text()).toContain('Master layout (ZnMasterSlaveLayout)')
    expect(wrapper.text()).toContain('Utilities')
    expect(wrapper.text()).toContain('About app (ZnAbout)')
    expect(wrapper.text()).toContain('Settings (settings-core)')
  })

  it('agrupa la navegación por librería con subsecciones', async () => {
    const { wrapper } = await mountAt('/buttons')

    expect(wrapper.text()).toContain('@zn-apps/ui-core')
    expect(wrapper.text()).toContain('@zn-apps/ui-about')
    expect(wrapper.text()).toContain('@zn-apps/settings-core')
    expect(wrapper.text()).toContain('@zn-apps/pwa-integration')

    // Subsecciones de ui-core
    expect(wrapper.text()).toContain('Navigation')
    expect(wrapper.text()).toContain('Layout')
    expect(wrapper.text()).toContain('Controls')
    expect(wrapper.text()).toContain('Resources and utilities')

    // Subsecciones de pwa-integration
    expect(wrapper.text()).toContain('Theme and bars')
    expect(wrapper.text()).toContain('Installation')
  })

  it('colapsa y expande grupos desde el encabezado', async () => {
    const { wrapper } = await mountAt('/buttons')

    const coreHeader = findGroupHeader(wrapper, '@zn-apps/ui-core')
    const coreBody = () => wrapper.findAll('.nav-group-body')[0]

    expect(coreHeader.attributes('aria-expanded')).toBe('true')
    expect(coreBody().element.style.display).toBe('')

    await coreHeader.trigger('click')

    expect(coreHeader.attributes('aria-expanded')).toBe('false')
    expect(coreBody().element.style.display).toBe('none')

    await coreHeader.trigger('click')

    expect(coreHeader.attributes('aria-expanded')).toBe('true')
    expect(coreBody().element.style.display).toBe('')
  })

  it('re-expande automáticamente el grupo de la vista activa', async () => {
    const { wrapper, router } = await mountAt('/buttons')

    const coreHeader = findGroupHeader(wrapper, '@zn-apps/ui-core')
    await coreHeader.trigger('click')
    expect(coreHeader.attributes('aria-expanded')).toBe('false')

    await router.push('/pwa/install')
    await wrapper.vm.$nextTick()

    expect(findGroupHeader(wrapper, '@zn-apps/pwa-integration').attributes('aria-expanded')).toBe('true')
    expect(coreHeader.attributes('aria-expanded')).toBe('false')

    await router.push('/sections')
    await wrapper.vm.$nextTick()

    expect(coreHeader.attributes('aria-expanded')).toBe('true')
  })

  it('permite cambiar la preferencia de tema desde el menú', async () => {
    const { wrapper } = await mountAt('/buttons')

    const darkOption = wrapper
      .findAll('.nav-theme-options button')
      .find((node) => node.text().includes('Dark'))
    expect(darkOption).toBeTruthy()

    await darkOption.trigger('click')

    expect(wrapper.find('.zn-app-root').classes()).toContain('zn-theme-dark')
  })

  it('navega a la vista de Cards al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/cards')

    expect(wrapper.findComponent(CardsPage).exists()).toBe(true)
  })

  it('navega a la vista de Switches al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/switches')

    expect(wrapper.findComponent(SwitchesPage).exists()).toBe(true)
  })

  it.each([
    ['/data/core', DataCorePage, 'Utilidades compartidas'],
    ['/data/form', DataFormPage, 'Valor confirmado'],
    ['/data/view', DataViewPage, 'Presentación de sólo lectura'],
    ['/data/editor', DataEditorPage, 'Edición por campo'],
    ['/data/grid', DataGridPage, 'Grilla completa'],
    ['/data/charts', ChartsPage, 'Gráficos SVG'],
    ['/data/charts-data', ChartsDataPage, 'Objetos de ejemplo']
  ])('monta la demo de ui-data en %s', async (path, page, expectedText) => {
    const { wrapper } = await mountAt(path)

    expect(wrapper.findComponent(page).exists()).toBe(true)
    expect(wrapper.text()).toContain(expectedText)
  })

  it('monta la galería de gráficos con todas las variantes', async () => {
    const { wrapper } = await mountAt('/data/charts')

    expect(wrapper.findComponent(ChartsPage).exists()).toBe(true)
    expect(wrapper.findAll('.zn-chart')).toHaveLength(6)
    expect(wrapper.findAll('[data-chart-mark="bar"]').length).toBeGreaterThan(0)
    expect(wrapper.findAll('[data-chart-mark="slice"]').length).toBeGreaterThan(0)
    // Seis miniaturas en tarjetas + seis en tamaño icono.
    expect(wrapper.findAll('.zn-chart-shape')).toHaveLength(12)
  })

  it('muestra los objetos data y config de cada ejemplo de gráficos', async () => {
    const { wrapper } = await mountAt('/data/charts-data')

    expect(wrapper.findComponent(ChartsDataPage).exists()).toBe(true)
    expect(wrapper.findAll('.chart-payload')).toHaveLength(18)
    expect(wrapper.text()).toContain('"type": "bar-stacked"')
    expect(wrapper.text()).toContain('"month": "Ene"')
  })

  it.each([
    ['/calendar/month', CalendarMonthPage, 'Selección de un día'],
    ['/calendar/range', CalendarRangePage, 'Rango de fechas'],
    ['/calendar/week', CalendarWeekPage, 'Vista de semana'],
    ['/calendar/day', CalendarDayPage, 'Vista de día']
  ])('monta la demo de ui-calendar en %s', async (path, page, expectedText) => {
    const { wrapper } = await mountAt(path)

    expect(wrapper.findComponent(page).exists()).toBe(true)
    expect(wrapper.text()).toContain(expectedText)
    expect(wrapper.find('.zn-calendar').exists()).toBe(true)
  })

  it('monta la demo del swiper de contenido', async () => {
    const { wrapper } = await mountAt('/swiper')

    expect(wrapper.findComponent(SwiperPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('Swiper básico con autoplay')
    expect(wrapper.text()).toContain('@zn-apps/ui-swiper')
    expect(wrapper.text()).toContain('Ubicación y variantes de las flechas')
    expect(wrapper.findAll('.zn-swiper')).toHaveLength(5)
    // `outside` es la ubicación por defecto de las flechas; `overlay` se activa
    // desde los botones de la demo.
    expect(wrapper.findAll('.zn-swiper--arrows-outside')).toHaveLength(5)
    expect(wrapper.findAll('.zn-swiper--arrows-overlay')).toHaveLength(0)
  })

  it('navega a la vista de ZnAvatar al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/avatar')

    expect(wrapper.findComponent(AvatarPage).exists()).toBe(true)
    expect(wrapper.find('.zn-avatar').exists()).toBe(true)
  })

  it('navega a la vista de ZnList al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/lists')

    expect(wrapper.findComponent(ListsPage).exists()).toBe(true)
    expect(wrapper.find('.zn-list').exists()).toBe(true)
  })

  it('navega a la vista de ui-file al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/files')

    expect(wrapper.findComponent(FilesPage).exists()).toBe(true)
    expect(wrapper.find('.zn-file-input').exists()).toBe(true)
  })

  it('navega a la demo del visor de imágenes', async () => {
    const { wrapper } = await mountAt('/media/viewer')

    expect(wrapper.findComponent(ImageViewerPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('Galería con índice inicial')
    expect(wrapper.findAll('.zn-image-viewer').length).toBeGreaterThan(0)
    expect(wrapper.text()).toContain('@zn-apps/ui-media')
  })

  it('navega a la demo del recorte de imágenes', async () => {
    const { wrapper } = await mountAt('/media/cropper')

    expect(wrapper.findComponent(ImageCropperPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('Recorte cuadrado con forma seleccionable')
    expect(wrapper.find('.zn-image-cropper').exists()).toBe(true)
    expect(wrapper.findAll('.zn-image-cropper__shape').length).toBe(3)
  })

  it('navega a la vista de Chips al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/inputs/chip')

    expect(wrapper.findComponent(ChipPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('assist')
    expect(wrapper.text()).toContain('suggestion')
  })

  it('navega a la vista de diálogos al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/dialogs')

    expect(wrapper.findComponent(DialogsPage).exists()).toBe(true)
  })

  it('navega a la vista de Icons al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/icons')

    expect(wrapper.findComponent(IconsPage).exists()).toBe(true)
  })

  it('navega a la vista de Layout al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/layout')

    expect(wrapper.findComponent(LayoutPage).exists()).toBe(true)
  })

  it('navega a la vista de Sections al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/sections')

    expect(wrapper.findComponent(SectionsPage).exists()).toBe(true)
  })

  it('navega a la vista de Screen al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/screen')

    expect(wrapper.findComponent(ScreenPage).exists()).toBe(true)
  })

  it('navega a la vista de Tabs al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/tabs')

    expect(wrapper.findComponent(TabsPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('Pestañas principales')
    expect(wrapper.text()).toContain('Información general del catálogo.')
  })

  it('navega a la vista de NavigationLayout al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/navigation-layout')

    expect(wrapper.findComponent(NavigationLayoutPage).exists()).toBe(true)
  })

  it('navega a la vista legacy al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/legacy')

    expect(wrapper.findComponent(LegacyPage).exists()).toBe(true)
  })

  it('navega a About y muestra los metadatos del package.json', async () => {
    const { wrapper } = await mountAt('/about')

    expect(wrapper.findComponent(AboutPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('kitchensink')
    expect(wrapper.text()).toContain('A catalog of shared ZN Apps components and utilities.')
    expect(wrapper.text()).toContain('ZN Apps')
  })

  it('navega a la vista de settings-core al cambiar de ruta', async () => {
    const { wrapper } = await mountAt('/settings')

    expect(wrapper.findComponent(SettingsPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('Estado reactivo y almacenamiento')
  })

  it('navega a la vista de esquema de color de pwa-integration', async () => {
    const { wrapper } = await mountAt('/pwa/color-scheme')

    expect(wrapper.findComponent(ColorSchemePage).exists()).toBe(true)
    expect(wrapper.text()).toContain('Tema del sistema')
    expect(wrapper.text()).toContain('Tema resuelto')
  })

  it('navega a la vista de barras del sistema de pwa-integration', async () => {
    const { wrapper } = await mountAt('/pwa/bar-styling')

    expect(wrapper.findComponent(PwaMetaPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('theme-color')
    expect(wrapper.text()).toContain('Sincronizar con la pantalla')
  })

  it('navega a la vista de instalación PWA de pwa-integration', async () => {
    const { wrapper } = await mountAt('/pwa/install')

    expect(wrapper.findComponent(PwaInstallPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('¿Instalada como PWA?')
    expect(wrapper.text()).toContain('Instalar ahora')
  })

  it('navega a la vista de ui-swiper', async () => {
    const { wrapper } = await mountAt('/swiper')

    expect(wrapper.findComponent(SwiperPage).exists()).toBe(true)
    expect(wrapper.text()).toContain('Swiper de contenido (ZnSwiper)')
    expect(wrapper.findAll('.zn-swiper').length).toBeGreaterThan(0)
  })
})
