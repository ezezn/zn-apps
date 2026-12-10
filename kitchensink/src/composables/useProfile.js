import { computed, reactive } from 'vue'
import { settings } from '../i18n.js'

/**
 * Perfil del usuario del catálogo. Persiste `name` y `avatar` (data URL) en el
 * documento de `settings-core` y expone un estado reactivo compartido por el
 * menú y las páginas de ejemplo.
 */
settings.define('user', { name: 'Invitado', avatar: '' })

const state = reactive({
  name: settings.user.name || 'Invitado',
  avatar: settings.user.avatar || ''
})

export function useProfile() {
  const initials = computed(() =>
    state.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('')
  )

  function setName(value) {
    const name = String(value || '').trim() || 'Invitado'
    state.name = name
    settings.user.name = name
  }

  function setAvatar(value) {
    state.avatar = value || ''
    settings.user.avatar = state.avatar
  }

  function resetProfile() {
    settings.reset('user')
    state.name = settings.user.name || 'Invitado'
    state.avatar = settings.user.avatar || ''
  }

  return { profile: state, initials, setName, setAvatar, resetProfile }
}
