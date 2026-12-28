import { onBeforeUnmount, watch } from 'vue'

/**
 * Cierra un panel desplegable cuando el usuario hace pointerdown fuera del
 * contenedor o pulsa Escape. Los listeners sólo viven mientras el panel está
 * abierto y se limpian al desmontar el componente.
 */
export function useDismissable(open, rootRef, close) {
  function detach() {
    if (typeof document === 'undefined') return
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('keydown', onKeydown)
  }

  function onPointerDown(event) {
    if (!open.value) return
    if (rootRef.value && !rootRef.value.contains(event.target)) close()
  }

  function onKeydown(event) {
    if (open.value && event.key === 'Escape') close()
  }

  watch(open, (value) => {
    if (typeof document === 'undefined') return
    if (value) {
      document.addEventListener('pointerdown', onPointerDown)
      document.addEventListener('keydown', onKeydown)
    } else {
      detach()
    }
  })

  onBeforeUnmount(detach)
}
