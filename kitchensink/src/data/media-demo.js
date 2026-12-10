/**
 * Imágenes de ejemplo para las demos de `ui-media`.
 *
 * Son SVG en data URL (sin red) con dimensiones reales para que el visor y el
 * recortador tengan `naturalWidth`/`naturalHeight` y puedan calcular el encaje.
 */
function svgDataUrl(markup) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`
}

function landscape({ background, sun, hill, label }) {
  return svgDataUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="${background}"/><circle cx="880" cy="230" r="130" fill="${sun}"/><path d="M0 620 300 380 560 620 780 470 1200 700v100H0z" fill="${hill}"/><text x="60" y="120" font-family="sans-serif" font-size="64" fill="#ffffff" opacity="0.85">${label}</text></svg>`
  )
}

function avatar({ background, face, label }) {
  return svgDataUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="${background}"/><circle cx="300" cy="300" r="210" fill="${face}"/><circle cx="230" cy="270" r="26" fill="#2f2f2f"/><circle cx="370" cy="270" r="26" fill="#2f2f2f"/><path d="M220 370q80 70 160 0" stroke="#2f2f2f" stroke-width="22" fill="none" stroke-linecap="round"/><text x="300" y="560" text-anchor="middle" font-family="sans-serif" font-size="44" fill="#ffffff" opacity="0.8">${label}</text></svg>`
  )
}

export const mediaImages = Object.freeze([
  {
    url: landscape({ background: '#6750a4', sun: '#e8def8', hill: '#4f378b', label: 'Amanecer' }),
    alt: 'Amanecer sobre las colinas',
    name: 'amanecer.svg'
  },
  {
    url: landscape({ background: '#006a6a', sun: '#98f2ec', hill: '#004f4f', label: 'Laguna' }),
    alt: 'Laguna entre montañas',
    name: 'laguna.svg'
  },
  {
    url: landscape({ background: '#8f4c38', sun: '#ffdbcf', hill: '#703b2b', label: 'Desierto' }),
    alt: 'Dunas al atardecer',
    name: 'desierto.svg'
  }
])

export const avatarImage = avatar({
  background: '#e8def8',
  face: '#6750a4',
  label: 'Avatar'
})
