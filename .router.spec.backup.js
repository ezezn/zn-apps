import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'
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

const teleportStub = {
  global: {
    stubs: {
      teleport: true,
      ZnIcon: '<div><slot /></div>',
      ZnApp: '<div />',
      ZnMasterSlaveLayout: '<div />',
      ZnDrawer: '<div />',
      ZnSwipeArea: '<div />',
      ZnPwaInstallPrompt: '<div />',
      ZnPwaUpdatePrompt: '<div />'
    }
  }
}

function mountRouted(view, extra = {}) {
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: '/', redirect: '/buttons' },
      { path: '/buttons', name: 'buttons', component: ButtonsPage },
      { path: '/cards', name: 'cards', component: CardsPage },
      { path: '/switches', name: 'switches', component: SwitchesPage },
      { path: '/inputs', name: 'inputs', component: () => import('../views/InputsPage.vue') },
      { path: '/inputs/chip', name: 'input-chip', component: ChipPage },
      { path: '/layout', name: 'layout', component: LayoutPage },
      { path: '/sections', name: 'sections', component: SectionsPage },
      { path: '/screen', name: 'screen', component: ScreenPage },
      { path: '/navigation-layout', name: 'navigation-layout', component: NavigationLayoutPage },
      { path: '/tabs', name: 'tabs', component: TabsPage },
      { path: '/dialogs', name: 'dialogs', component: DialogsPage },
      { path: '/icons', name: 'icons', component: IconsPage },
      { path: '/avatar', name: 'avatar', component: () => import('../views/AvatarPage.vue') },
      { path: '/lists', name: 'lists', component: ListsPage },
      { path: '/files', name: 'files', component: FilesPage },
      { path: '/legacy', name: 'legacy', component: LegacyPage },
      { path: '/about', name: 'about', component: AboutPage },
      { path: '/settings', name: 'settings', component: SettingsPage },
      { path: '/pwa/color-scheme', name: 'pwa-color-scheme', component: ColorSchemePage },
      { path: '/pwa/bar-styling', name: 'pwa-bar-styling', component: PwaMetaPage },
      { path: '/pwa/install', name: 'pwa-install', component: PwaInstallPage }
    ]
  })

  const wrapper = mount(view, {
    global: {
      plugins: [router],
      provide: () => ({ settings: {} }),
      ...teleportStub,
      ...extra
    }
  })
  router.isReady()
  return { wrapper, router }
}

describe('Kitchensink App & Router', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('renderiza la barra lateral con enlaces de navegación', async () => {
    const wrapper = mount(
      {
        template: '<div id="shell"><slot /></div>',
        components: { RouterView: { template: '<RouterView />' } }
      },
      {
    global: {
      plugins: [
        createRouter({
          history: createWebHistory(),
          routes: [
            { path: '/', redirect: '/buttons' },
            { path: '/buttons', name: 'buttons', component: ButtonsPage },
            { path: '/avatar', name: 'avatar', component: () => import('../views/AvatarPage.vue') },
            { path: '/lists', name: 'lists', component: ListsPage },
            { path: '/files', name: 'files', component: FilesPage },
            { path: '/settings', name: 'settings', component: SettingsPage }
          ]
        }),
        teleportStub.global.stubs.ZnApp
      ],
      stubs: { RouterView: false }
    }
      }
    )
    await wrapper.vm.$nextTick()
    const links = wrapper.findAll('a')
    expect(links.length).toBeGreaterThan(0)
  })

  it('monta la demo de ZnList en /lists', async () => {
    const { wrapper } = mountRouted(ListsPage, {
      global: { stubs: { ZnSelect: true, ZnDatePicker: true, ZnColorInput: true, ZnExport: true } }
    })
    await wrapper.vm.$nextTick()

    expect(wrapper.findComponent({ name: 'DemoView' }).exists()).toBe(true)
    expect(wrapper.find('.zn-list').exists()).toBe(true)
  })

  it('monta la demo de ui-file en /files', async () => {
    const { wrapper } = mountRouted(FilesPage, {
      global: { stubs: { ZnSelect: true, ZnDatePicker: true, ZnColorInput: true, ZnExport: true } }
    })
    await wrapper.vm.$nextTick()

    expect(wrapper.findComponent({ name: 'DemoView' }).exists()).toBe(true)
    expect(wrapper.find('.zn-file-input').exists()).toBe(true)
  })

  it('navega a la vista de Swiper al cambiar de ruta', async () => {
    const { wrapper } = mountRouted(SwiperPage, {
      global: { stubs: { ZnSwipeArea: true } }
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.findComponent({ name: 'DemoView' }).exists()).toBe(true)
  })
})
