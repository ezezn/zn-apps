<template>
  <ZnApp :mode="preference">
    <router-view />

    <ZnDialogHost />

    <!-- Popups de PWA: hijos directos de ZnApp (position: fixed). -->
    <ZnPwaInstallPrompt
      :title="t('pwa.installTitle')"
      :message="t('pwa.installMessage')"
      :image="pwaIconUrl"
      :delay-ms="2000"
    />
    <ZnPwaUpdatePrompt
      :title="t('pwa.updateTitle')"
      :message="t('pwa.updateMessage')"
      :update-text="t('pwa.updateText')"
      :dismiss-text="t('pwa.dismissUpdate')"
    />
  </ZnApp>
</template>

<script setup>
import '@zn-apps/ui-core/dist/ui-core.css'
import { ZnApp, ZnDialogHost } from '@zn-apps/ui-core'
import { ZnPwaInstallPrompt, ZnPwaUpdatePrompt } from '@zn-apps/pwa-integration'
import { useI18n } from 'vue-i18n'
import { useAppTheme } from './composables/useAppTheme.js'

const { t } = useI18n()
const { preference } = useAppTheme()

const pwaIconUrl = `${import.meta.env.BASE_URL}pwa-icon.svg`
</script>
