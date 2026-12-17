import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../views/HomePage.vue'
import EditorPage from '../views/EditorPage.vue'
import ExecutorPage from '../views/ExecutorPage.vue'
import UsersPage from '../views/UsersPage.vue'
import { pinia } from '../stores/index.js'
import { useSessionStore } from '../stores/session.js'

export const routes = [
  // Home es el lanzador de colecciones, sin navegación principal de la app.
  { path: '/', name: 'home', component: HomePage },
  { path: '/editor/:projectName', name: 'editor', component: EditorPage, props: true },
  { path: '/app/:projectName', name: 'executor', component: ExecutorPage, props: true },
  // Administración de usuarios: página aislada, sólo accesible al administrador.
  {
    path: '/users',
    name: 'users',
    component: UsersPage,
    beforeEnter: () => {
      const session = useSessionStore(pinia)
      return session.isAdmin ? true : { name: 'home' }
    }
  },
  // Cualquier entrada directa (incluido `index.html`, start_url del manifest) arranca en Home.
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})
