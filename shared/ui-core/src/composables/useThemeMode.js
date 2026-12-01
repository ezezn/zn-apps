import { onScopeDispose, readonly, ref } from 'vue'

/**
 * Resolved light/dark mode of the document.
 *
 * `ZnApp` writes `zn-theme-light` / `zn-theme-dark` on `<body>`; the global CSS
 * also accepts `dark-theme`. Outside an app (tests, embeds) the system
 * preference is used. One shared observer serves every consumer.
 */
const mode = ref('light')
let subscribers = 0
let observer = null
let mediaQuery = null

function systemIsDark() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  )
}

function resolveMode() {
  const body =
    typeof document !== 'undefined' ? document.body : null
  if (body?.classList.contains('zn-theme-dark') || body?.classList.contains('dark-theme')) {
    return 'dark'
  }
  if (body?.classList.contains('zn-theme-light')) return 'light'
  return systemIsDark() ? 'dark' : 'light'
}

function refresh() {
  mode.value = resolveMode()
}

function subscribe() {
  subscribers += 1
  if (subscribers > 1) return

  if (typeof document !== 'undefined' && document.body) {
    observer = new MutationObserver(refresh)
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })
  }

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener?.('change', refresh)
  }

  refresh()
}

function unsubscribe() {
  subscribers = Math.max(0, subscribers - 1)
  if (subscribers > 0) return

  observer?.disconnect()
  observer = null
  mediaQuery?.removeEventListener?.('change', refresh)
  mediaQuery = null
}

export function useThemeMode() {
  subscribe()
  onScopeDispose(unsubscribe)
  return { mode: readonly(mode) }
}

/** Test helper: recompute the mode after changing `<body>` classes manually. */
export function refreshThemeMode() {
  refresh()
}
