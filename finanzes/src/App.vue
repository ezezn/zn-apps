<template>
  <ZnApp :mode="preference">
    <UserGate v-if="!activeUser" />

    <ZnMasterSlaveLayout v-else :view-key="$route.fullPath">
      <template #master>
        <ZnScreen :title="t('app.title')" :subtitle="t('app.subtitle')">
          <nav :aria-label="t('nav.navigation')">
            <div class="nav-group">
              <router-link to="/" class="nav-link">
                <ZnIcon name="home" :size="20" />
                <span>{{ t('nav.home') }}</span>
              </router-link>
              <router-link to="/transactions" class="nav-link">
                <ZnIcon name="receipt_long" :size="20" />
                <span>{{ t('nav.transactions') }}</span>
              </router-link>
              <router-link to="/accounts" class="nav-link">
                <ZnIcon name="account_balance_wallet" :size="20" />
                <span>{{ t('nav.accounts') }}</span>
              </router-link>
              <router-link to="/scheduled" class="nav-link">
                <ZnIcon name="event_repeat" :size="20" />
                <span>{{ t('nav.scheduled') }}</span>
              </router-link>
            </div>

            <!-- Secondary options pinned to the bottom of the visible panel. -->
            <div class="nav-group nav-group--secondary">
              <div v-if="activeUser" class="nav-user">
                <UserAvatar :user="activeUser" :size="28" />
                <span>{{ activeUser.name }}</span>
              </div>
              <router-link to="/settings" class="nav-link">
                <ZnIcon name="settings" :size="20" />
                <span>{{ t('nav.settings') }}</span>
              </router-link>
            </div>
          </nav>
        </ZnScreen>
      </template>

      <router-view />
    </ZnMasterSlaveLayout>

    <ZnDialogHost />

    <!-- PWA popups: direct children of ZnApp (position: fixed). -->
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
import { onMounted } from 'vue'
import UserAvatar from './components/UserAvatar.vue'
import '@zn-apps/ui-core/dist/ui-core.css'
import {
  ZnApp,
  ZnDialogHost,
  ZnIcon,
  ZnMasterSlaveLayout,
  ZnScreen
} from '@zn-apps/ui-core'
import { ZnPwaInstallPrompt, ZnPwaUpdatePrompt } from '@zn-apps/pwa-integration'
import { i18n } from './i18n/index.js'
import { useAppTheme } from './composables/useAppTheme.js'
import { useActiveUser } from './composables/useActiveUser.js'
import { useUsersStore } from './stores/users.js'
import UserGate from './components/UserGate.vue'

const t = (...args) => i18n.global.t(...args)
const { preference } = useAppTheme()
const { activeUser } = useActiveUser()
const usersStore = useUsersStore()

const pwaIconUrl = `${import.meta.env.BASE_URL}pwa-icon.svg`

onMounted(() => {
  usersStore.load()
})
</script>

<style scoped>
.nav-link {
  gap: 12px;
}

.nav-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* ui-core stretches the <nav>; auto margin pushes the secondary group down. */
.nav-group--secondary {
  margin-top: auto;
  padding-top: 8px;
}

.nav-user {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px 4px;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
}
</style>
