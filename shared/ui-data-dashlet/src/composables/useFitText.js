import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Calcula el tamaño de fuente que muestra `node` en una sola línea dentro del
 * ancho disponible.
 *
 * Mide el propio nodo y reduce 1px por paso hasta que `scrollWidth` cabe en
 * `clientWidth`; nunca baja de `min`. Devuelve el tamaño aplicado en px.
 *
 * Exportada aparte del composable para poder probarla sin montar un componente.
 */
export function fitFontSize(node, { max = 40, min = 12 } = {}) {
  if (!node) return max

  const available = node.clientWidth
  // Sin layout (tests sin CSS, `display: none`) no hay nada que ajustar.
  if (available <= 0) return max

  let size = max
  node.style.fontSize = `${size}px`
  while (size > min && node.scrollWidth > available) {
    size -= 1
    node.style.fontSize = `${size}px`
  }
  return size
}

/**
 * Adapta el texto de un elemento al ancho de su contenedor.
 *
 * Ajusta en el montaje, cuando cambia el ancho (ResizeObserver) y cuando el
 * consumidor llama a `fit()` tras cambiar el texto. El elemento destino debe
 * ser un bloque de una sola línea (`white-space: nowrap`).
 *
 * @param {{ max?: number, min?: number }} options
 *  - max: tamaño inicial en px (se usa cuando el texto ya cabe)
 *  - min: tamaño mínimo legible; por debajo se recorta con elipsis
 */
export function useFitText({ max = 40, min = 12 } = {}) {
  const el = ref(null)
  const fontSize = ref(max)
  let observer = null
  let lastWidth = 0

  function fit() {
    const node = el.value
    if (!node) return
    lastWidth = node.clientWidth
    fontSize.value = fitFontSize(node, { max, min })
  }

  onMounted(() => {
    fit()
    // Con fuentes web la medida del montaje puede ser la de la fuente de reserva.
    if (typeof document !== 'undefined') {
      document.fonts?.ready?.then?.(() => fit())?.catch?.(() => {})
    }
    if (typeof ResizeObserver !== 'function' || !el.value) return
    observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width ?? el.value?.clientWidth ?? 0
      // Solo importa el ancho: cambiar la fuente cambia la altura, no el ancho.
      if (Math.abs(width - lastWidth) < 1) return
      fit()
    })
    observer.observe(el.value)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })

  return { el, fontSize, fit }
}
