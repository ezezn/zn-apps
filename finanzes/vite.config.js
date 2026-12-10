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
  base: '/zn-apps/finanzes/',
  resolve: {
    alias: {
      // Shared sources so icons, tokens and the app always ship together.
      '@zn-apps/ui-core/dist/ui-core.css': resolve(__dirname, '../shared/ui-core/src/assets/css/global.css'),
      '@zn-apps/ui-core': resolve(__dirname, '../shared/ui-core/src/index.js'),
      '@zn-apps/settings-core': resolve(__dirname, '../shared/settings-core/src/index.js'),
      '@zn-apps/pwa-integration': resolve(__dirname, '../shared/pwa-integration/src/index.js'),
      '@zn-apps/ui-data-core': resolve(__dirname, '../shared/ui-data-core/src/index.js'),
      '@zn-apps/ui-data-form': resolve(__dirname, '../shared/ui-data-form/src/index.js'),
      '@zn-apps/ui-data-view': resolve(__dirname, '../shared/ui-data-view/src/index.js'),
      '@zn-apps/ui-data-richtext': resolve(__dirname, '../shared/ui-data-richtext/src/index.js'),
      '@zn-apps/ui-data-grid': resolve(__dirname, '../shared/ui-data-grid/src/index.js'),
      '@zn-apps/ui-data-charts': resolve(__dirname, '../shared/ui-data-charts/src/index.js'),
      '@zn-apps/ui-data-dashlet': resolve(__dirname, '../shared/ui-data-dashlet/src/index.js'),
      '@zn-apps/ui-swiper': resolve(__dirname, '../shared/ui-swiper/src/index.js'),
      '@zn-apps/ui-media': resolve(__dirname, '../shared/ui-media/src/index.js'),
      '@zn-apps/ui-file': resolve(__dirname, '../shared/ui-file/src/index.js')
    }
  },
  worker: {
    format: 'es'
  },
  plugins: [
    vue(),
    changelogPlugin({ root: __dirname }),
    VitePWA({
      registerType: 'prompt',
      workbox: {
        mode: 'development',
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
        name: 'Finanzes',
        short_name: 'Finanzes',
        description: 'Personal finance PWA: accounts, transactions, daily balances and scheduled payments.',
        start_url: '/zn-apps/finanzes/index.html',
        scope: '/zn-apps/finanzes/',
        // Light MD3 background: no blue flash while initPwaThemeSync() resolves.
        theme_color: '#FEF7FF',
        background_color: '#FEF7FF',
        display: 'standalone',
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
