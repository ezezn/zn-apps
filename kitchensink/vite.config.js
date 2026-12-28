import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { changelogPlugin } from '../scripts/vite-changelog-plugin.mjs'
import { existsSync, readdirSync } from 'fs'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
const __dirname = dirname(fileURLToPath(import.meta.url))
const publicIconsDir = resolve(__dirname, 'public/icons')
const hasIconSprites = existsSync(publicIconsDir)
  && readdirSync(publicIconsDir).some((file) => /^sprite-[a-z-]+\.svg$/.test(file))

export default defineConfig({
  base: '/zn-apps/kitchensink/',
  resolve: {
    // Resolve @zn-apps/ui-core to the source (dev + build) to use the generated
    // icon name catalogs and sprite chunks instead of the pre-built dist package.
    // Array form: Vite 8 (rolldown) does not accept function replacements.
    alias: [
      {
        find: /^@zn-apps\/ui-core$/,
        replacement: resolve(__dirname, '../shared/ui-core/src/index.js')
      },
      {
        find: '@zn-apps/ui-core/dist/ui-core.css',
        replacement: resolve(__dirname, '../shared/ui-core/src/assets/css/global.css')
      },
      { find: '@zn-apps/settings-core', replacement: resolve(__dirname, '../shared/settings-core/src/index.js') },
      { find: '@zn-apps/ui-about', replacement: resolve(__dirname, '../shared/ui-about/src/index.js') },
      { find: '@zn-apps/pwa-integration', replacement: resolve(__dirname, '../shared/pwa-integration/src/index.js') },
      { find: '@zn-apps/ui-data-core', replacement: resolve(__dirname, '../shared/ui-data-core/src/index.js') },
      { find: '@zn-apps/ui-data-form', replacement: resolve(__dirname, '../shared/ui-data-form/src/index.js') },
      { find: '@zn-apps/ui-data-view', replacement: resolve(__dirname, '../shared/ui-data-view/src/index.js') },
      { find: '@zn-apps/ui-data-editor', replacement: resolve(__dirname, '../shared/ui-data-editor/src/index.js') },
      { find: '@zn-apps/ui-data-grid', replacement: resolve(__dirname, '../shared/ui-data-grid/src/index.js') },
      { find: '@zn-apps/ui-data-richtext', replacement: resolve(__dirname, '../shared/ui-data-richtext/src/index.js') },
      { find: '@zn-apps/ui-calendar', replacement: resolve(__dirname, '../shared/ui-calendar/src/index.js') },
      { find: '@zn-apps/ui-data-charts', replacement: resolve(__dirname, '../shared/ui-data-charts/src/index.js') },
      { find: '@zn-apps/ui-data-dashlet', replacement: resolve(__dirname, '../shared/ui-data-dashlet/src/index.js') },
      { find: '@zn-apps/ui-swiper', replacement: resolve(__dirname, '../shared/ui-swiper/src/index.js') },
      { find: '@zn-apps/ui-media', replacement: resolve(__dirname, '../shared/ui-media/src/index.js') },
      { find: '@zn-apps/ui-file', replacement: resolve(__dirname, '../shared/ui-file/src/index.js') }
    ]
  },
  plugins: [
    vue(),
    changelogPlugin({ root: __dirname }),
    VitePWA({
      registerType: 'prompt',
      workbox: {
        mode: 'development',
        // Los sprites solo existen si el perfil de iconos genera algunos.
        // Incluirlos en el precache permite usar los iconos desde la primera
        // visita sin conexión, además del caché bajo demanda.
        globPatterns: [
          '**/*.{js,css,html,ico,png,webmanifest}',
          ...(hasIconSprites ? ['icons/sprite-*.svg'] : [])
        ],
        // Los sprites de iconos se descargan bajo demanda: se cachean en la
        // primera visita para que la app siga funcionando offline.
        runtimeCaching: [
          {
            urlPattern: /\/icons\/sprite-[a-z-]+\.svg$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'zn-icon-sprites',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 30 }
            }
          }
        ]
      },
      manifest: {
        name: 'Dev Kitchensink',
        short_name: 'kitchensink',
        description: 'Kitchensink for the local Material UI and helpers of this monorepo',
        start_url: '/zn-apps/kitchensink/index.html',
        scope: '/zn-apps/kitchensink/',
        // Colores del esquema claro de Material Design 3 (--md-background).
        // Evitan el azul por defecto en la barra de navegación del sistema
        // mientras arranca la app; luego initPwaThemeSync() los actualiza.
        theme_color: '#FEF7FF',
        background_color: '#FEF7FF',
        display: 'standalone',
        // Escritorio instalado: la Top App Bar ocupa la titlebar nativa.
        // Navegadores/móvil ignoran el override y usan `standalone`.
        display_override: ['window-controls-overlay', 'standalone'],
        icons: [
          {
            src: 'pwa-icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'pwa-icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ]
})
