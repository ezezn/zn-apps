import { computed, ref } from 'vue'
import { settings } from '../i18n/index.js'
import { useUsersStore } from '../stores/users.js'
import { requiresPassword, verifyPassword } from '../helpers/passwords.js'

const activeUserId = ref(Number(settings.activeUserId) || null)
/** User unlocked in this session; a reload asks for the password again. */
const unlockedUserId = ref(null)

/**
 * Active user of this device; `null` shows the user gate. A user protected by
 * a password only becomes active after `selectUser` verifies it.
 */
export function useActiveUser() {
  const usersStore = useUsersStore()

  const activeUser = computed(() => {
    const user = usersStore.users.find((entry) => entry.id === activeUserId.value) || null
    if (!user) return null
    if (requiresPassword(user) && unlockedUserId.value !== user.id) return null
    return user
  })

  /** Returns false when the password does not match the stored hash. */
  async function selectUser(user, password = '') {
    if (!user) return false
    if (requiresPassword(user) && !(await verifyPassword(password, user))) return false
    unlockedUserId.value = user.id
    activeUserId.value = user.id
    settings.activeUserId = user.id
    return true
  }

  function clearActiveUser() {
    activeUserId.value = null
    unlockedUserId.value = null
    settings.activeUserId = null
  }

  /** True when a remembered user is waiting for its password after a reload. */
  const isLocked = computed(() => {
    const user = usersStore.users.find((entry) => entry.id === activeUserId.value)
    return Boolean(user && requiresPassword(user) && unlockedUserId.value !== user.id)
  })

  return { activeUserId, activeUser, isLocked, selectUser, clearActiveUser }
}
