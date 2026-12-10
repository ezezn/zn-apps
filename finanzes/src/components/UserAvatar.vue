<template>
  <ZnAvatar
    :src="src"
    :alt="alt"
    :size="size"
    :shape="shape"
  >
    <template #fallback>
      <ZnIcon :name="icon" :size="iconSize" />
    </template>
  </ZnAvatar>
</template>

<script setup>
import { computed } from 'vue'
import { ZnAvatar, ZnIcon } from '@zn-apps/ui-core'
import { userAvatarIcon, userAvatarSrc } from '../data/avatars.js'

/**
 * Avatar de un usuario de finanzes: dibuja la imagen guardada (data URL o URL)
 * y, si el perfil conserva un icono Material, usa `ZnAvatar` con ese icono como
 * reserva. Así el campo `user.avatar` admite ambas generaciones de datos.
 */
const props = defineProps({
  user: { type: Object, default: null },
  /** Valor alternativo a `user.avatar` (p. ej. un borrador del diálogo). */
  avatar: { type: String, default: null },
  size: { type: [Number, String], default: 40 },
  shape: { type: String, default: 'circular' }
})

const src = computed(() => userAvatarSrc({ avatar: props.avatar ?? props.user?.avatar }))
const icon = computed(() => userAvatarIcon({ avatar: props.avatar ?? props.user?.avatar }))
const alt = computed(() => props.user?.name || '')
const iconSize = computed(() => {
  const side = Number.parseFloat(props.size)
  return Number.isFinite(side) ? Math.round(Math.min(Math.max(side * 0.55, 14), 96)) : 24
})
</script>
