import { describe, expect, it } from 'vitest'
import { fitFontSize } from '../useFitText.js'

/**
 * Nodo falso: el ancho del contenido crece linealmente con el tamaño de fuente,
 * como el texto real de una sola línea.
 */
function fakeNode(clientWidth, pxPerChar = 10) {
  const node = {
    clientWidth,
    style: {},
    get scrollWidth() {
      return (Number.parseFloat(node.style.fontSize) || 0) * pxPerChar
    }
  }
  return node
}

describe('fitFontSize', () => {
  it('keeps the maximum size when the text already fits', () => {
    const node = fakeNode(500)
    expect(fitFontSize(node, { max: 40, min: 12 })).toBe(40)
    expect(node.style.fontSize).toBe('40px')
  })

  it('shrinks until the text fits the available width', () => {
    // 40px * 5 = 200px de contenido en 100px disponibles → 20px.
    const node = fakeNode(100, 5)
    expect(fitFontSize(node, { max: 40, min: 12 })).toBe(20)
    expect(node.scrollWidth).toBeLessThanOrEqual(node.clientWidth)
  })

  it('never goes below the minimum size', () => {
    const node = fakeNode(10, 5)
    expect(fitFontSize(node, { max: 40, min: 12 })).toBe(12)
    expect(node.style.fontSize).toBe('12px')
  })

  it('keeps the maximum when there is no layout (clientWidth 0)', () => {
    const node = fakeNode(0)
    expect(fitFontSize(node, { max: 40, min: 12 })).toBe(40)
  })

  it('tolerates a missing node', () => {
    expect(fitFontSize(null, { max: 40, min: 12 })).toBe(40)
  })
})
