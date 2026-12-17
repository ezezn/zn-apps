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

// Monta con la ruta inicial ya resuelta para pintar el contenido en el primer frame.
router.isReady().then(() => app.mount('#app'))
