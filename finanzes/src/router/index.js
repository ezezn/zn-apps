import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../views/HomePage.vue'
import TransactionsPage from '../views/TransactionsPage.vue'
import AccountsPage from '../views/AccountsPage.vue'
import ScheduledPage from '../views/ScheduledPage.vue'
import SettingsPage from '../views/SettingsPage.vue'

export const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/transactions', name: 'transactions', component: TransactionsPage },
  { path: '/accounts', name: 'accounts', component: AccountsPage },
  { path: '/scheduled', name: 'scheduled', component: ScheduledPage },
  { path: '/settings', name: 'settings', component: SettingsPage },
  // Direct entries (including the manifest `start_url` index.html) start at Home.
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})
