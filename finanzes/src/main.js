import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { i18n } from './i18n/index.js'
import { router } from './router/index.js'
import { pinia } from './stores/index.js'
import {
  initPwaInstallListener,
  initPwaUpdateListener,
  initPwaThemeSync
} from '@zn-apps/pwa-integration'

initPwaInstallListener()
initPwaUpdateListener()
initPwaThemeSync()

const app = createApp(App)
app.use(pinia).use(router).use(i18n)

// Mount with the initial route resolved: on mobile the layout focuses the page
// from the first paint instead of an empty slot.
router.isReady().then(() => app.mount('#app'))
