/**
 * Avatares SVG incluidos en la app para que cada usuario elija el suyo.
 *
 * Cada opción se guarda como data URL (`data:image/svg+xml,...`) en
 * `user.avatar`, el mismo campo que acepta `ZnAvatar`; así, una imagen subida
 * y reducida con `downscaleImageFile()` ocupará el mismo lugar sin cambiar el
 * modelo de datos.
 */

function svgDataUrl(markup) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`
}

/** Icono Material que se usa cuando el usuario no eligió imagen. */
export const DEFAULT_AVATAR = 'person'

export const AVATAR_OPTIONS = Object.freeze([
  {
    id: 'cat',
    labelKey: 'users.avatars.cat',
    value: svgDataUrl(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#FFE9CC"/><path d="M26 38 24 20l18 9zM70 38l2-18-18 9z" fill="#F4A261"/><circle cx="48" cy="54" r="26" fill="#F4A261"/><circle cx="39" cy="50" r="3.5" fill="#3E2723"/><circle cx="57" cy="50" r="3.5" fill="#3E2723"/><path d="M44 60h8l-4 5z" fill="#E76F51"/><path d="M42 68q6 6 12 0" stroke="#3E2723" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
    )
  },
  {
    id: 'fox',
    labelKey: 'users.avatars.fox',
    value: svgDataUrl(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#FFE3E0"/><path d="M22 32 26 14l16 10zM74 32 70 14 54 24z" fill="#E07A5F"/><path d="M22 38q0 34 26 42 26-8 26-42z" fill="#E07A5F"/><path d="M30 58h36q-4 18-18 22-14-4-18-22z" fill="#FFF6F0"/><circle cx="38" cy="50" r="3.5" fill="#3E2723"/><circle cx="58" cy="50" r="3.5" fill="#3E2723"/><path d="M44 64h8l-4 4z" fill="#3E2723"/></svg>'
    )
  },
  {
    id: 'panda',
    labelKey: 'users.avatars.panda',
    value: svgDataUrl(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#E4F1E4"/><circle cx="28" cy="30" r="11" fill="#2F2F2F"/><circle cx="68" cy="30" r="11" fill="#2F2F2F"/><circle cx="48" cy="52" r="27" fill="#FFFFFF"/><circle cx="38" cy="48" r="7" fill="#2F2F2F"/><circle cx="58" cy="48" r="7" fill="#2F2F2F"/><circle cx="38" cy="48" r="2.5" fill="#FFFFFF"/><circle cx="58" cy="48" r="2.5" fill="#FFFFFF"/><path d="M44 60h8l-4 5z" fill="#2F2F2F"/><path d="M42 68q6 5 12 0" stroke="#2F2F2F" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
    )
  },
  {
    id: 'frog',
    labelKey: 'users.avatars.frog',
    value: svgDataUrl(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#DFF3EC"/><circle cx="33" cy="34" r="11" fill="#66BB6A"/><circle cx="63" cy="34" r="11" fill="#66BB6A"/><circle cx="33" cy="34" r="6" fill="#FFFFFF"/><circle cx="63" cy="34" r="6" fill="#FFFFFF"/><circle cx="33" cy="34" r="3" fill="#2F2F2F"/><circle cx="63" cy="34" r="3" fill="#2F2F2F"/><circle cx="48" cy="58" r="24" fill="#66BB6A"/><path d="M36 60q12 12 24 0" stroke="#2F2F2F" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
    )
  },
  {
    id: 'owl',
    labelKey: 'users.avatars.owl',
    value: svgDataUrl(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#EDE7F6"/><path d="M26 34 30 18l14 10zM70 34 66 18 52 28z" fill="#7E57C2"/><circle cx="48" cy="56" r="26" fill="#7E57C2"/><circle cx="38" cy="48" r="10" fill="#FFFFFF"/><circle cx="58" cy="48" r="10" fill="#FFFFFF"/><circle cx="38" cy="48" r="4.5" fill="#4527A0"/><circle cx="58" cy="48" r="4.5" fill="#4527A0"/><path d="M44 56h8l-4 8z" fill="#FFB74D"/><path d="M38 74h20" stroke="#B39DDB" stroke-width="3" stroke-linecap="round"/></svg>'
    )
  },
  {
    id: 'robot',
    labelKey: 'users.avatars.robot',
    value: svgDataUrl(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#E3F2FD"/><path d="M48 18v10" stroke="#1E88E5" stroke-width="4" stroke-linecap="round"/><circle cx="48" cy="15" r="5" fill="#1E88E5"/><rect x="22" y="30" width="52" height="44" rx="12" fill="#64B5F6"/><rect x="12" y="44" width="8" height="16" rx="4" fill="#64B5F6"/><rect x="76" y="44" width="8" height="16" rx="4" fill="#64B5F6"/><circle cx="39" cy="48" r="7" fill="#FFFFFF"/><circle cx="57" cy="48" r="7" fill="#FFFFFF"/><circle cx="39" cy="48" r="3" fill="#14395C"/><circle cx="57" cy="48" r="3" fill="#14395C"/><rect x="38" y="61" width="20" height="5" rx="2.5" fill="#14395C"/></svg>'
    )
  }
])

/** Data URL del avatar con ese `id`, o `''` si no existe. */
export function avatarValue(id) {
  return AVATAR_OPTIONS.find((option) => option.id === id)?.value || ''
}

/** Indica si `avatar` es una imagen (data URL, URL o ruta) y no un icono. */
export function isAvatarImage(avatar) {
  return typeof avatar === 'string' && /^(data:image\/|https?:\/\/|\/|\.)/i.test(avatar)
}

/**
 * `src` que debe recibir `UserAvatar`: la imagen guardada, o `''` cuando el
 * usuario conserva un nombre de icono Material (`person`, `savings`…).
 */
export function userAvatarSrc(user) {
  return isAvatarImage(user?.avatar) ? user.avatar : ''
}

/** Icono de reserva para usuarios sin imagen. */
export function userAvatarIcon(user) {
  return isAvatarImage(user?.avatar) ? DEFAULT_AVATAR : user?.avatar || DEFAULT_AVATAR
}
