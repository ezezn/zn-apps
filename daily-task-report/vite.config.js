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
  base: '/zn-apps/daily-task-report/',
  resolve: {
    alias: {
      // Resolve @zn-apps/ui-core to the source (dev + build) to use the generated
      // icon name catalogs and sprite chunks instead of the pre-built dist package.
      '@zn-apps/ui-core/dist/ui-core.css': resolve(__dirname, '../shared/ui-core/src/assets/css/global.css'),
      '@zn-apps/ui-core': resolve(__dirname, '../shared/ui-core/src/index.js'),
      '@zn-apps/settings-core': resolve(__dirname, '../shared/settings-core/src/index.js'),
      '@zn-apps/ui-about': resolve(__dirname, '../shared/ui-about/src/index.js'),
      '@zn-apps/ui-calendar': resolve(__dirname, '../shared/ui-calendar/src/index.js'),
      '@zn-apps/pwa-integration': resolve(__dirname, '../shared/pwa-integration/src/index.js'),
      '@zn-apps/ui-data-core': resolve(__dirname, '../shared/ui-data-core/src/index.js'),
      '@zn-apps/ui-data-form': resolve(__dirname, '../shared/ui-data-form/src/index.js'),
      '@zn-apps/ui-data-view': resolve(__dirname, '../shared/ui-data-view/src/index.js'),
      '@zn-apps/ui-data-richtext': resolve(__dirname, '../shared/ui-data-richtext/src/index.js'),
      '@zn-apps/ui-file': resolve(__dirname, '../shared/ui-file/src/index.js')
    }
  },
  plugins: [
    vue(),
    changelogPlugin({ root: __dirname }),
    VitePWA({
      registerType: 'prompt',
      workbox: {
        mode: 'development',
        // Los sprites solo existen si el perfil de iconos genera algunos.
        globPatterns: [
          '**/*.{js,css,html,ico,png,webmanifest}',
          ...(hasIconSprites ? ['icons/sprite-*.svg'] : [])
        ],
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
        name: 'Daily Task Report',
        short_name: 'Task Report',
        description: 'Track and edit the tasks reported from an external work system.',
        start_url: '/zn-apps/daily-task-report/index.html',
        scope: '/zn-apps/daily-task-report/',
        // Colores del esquema claro de Material Design 3 (--md-background).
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
