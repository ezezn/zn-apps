<template>
  <component
    :is="tag"
    class="zn-list-item"
    :class="[
      `zn-list-item--${lines}-line`,
      {
        'zn-list-item--condensed': isCondensed,
        'zn-list-item--clickable': clickable,
        'zn-list-item--selected': selected,
        'zn-list-item--disabled': disabled
      }
    ]"
    :tabindex="clickable && !disabled ? 0 : undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    :role="clickable ? 'button' : undefined"
    @keydown="onKeydown"
  >
    <span v-if="hasLeading" class="zn-list-item__leading">
      <slot name="leading">
        <span
          v-if="checkbox"
          class="zn-list-item__checkbox"
          :class="{ 'zn-list-item__checkbox--checked': checked }"
          aria-hidden="true"
        >
          <ZnIcon v-if="checked" name="check" :size="16" />
        </span>
        <ZnAvatar
          v-else-if="avatar"
          :src="avatar"
          :alt="label"
          :size="isCondensed ? 32 : 40"
          shape="circular"
        />
        <ZnIcon v-else-if="icon" :name="icon" :size="24" />
        <span v-else class="zn-list-item__leading-text">{{ leadingText }}</span>
      </slot>
    </span>

    <span class="zn-list-item__content">
      <span class="zn-list-item__label">
        <slot>{{ label }}</slot>
      </span>
      <span v-if="supportingText || $slots.supporting" class="zn-list-item__supporting">
        <slot name="supporting">{{ supportingText }}</slot>
      </span>
    </span>

    <span v-if="trailingText || $slots.trailing" class="zn-list-item__trailing">
      <slot name="trailing">{{ trailingText }}</slot>
    </span>

    <span
      v-if="$slots.action"
      class="zn-list-item__action"
      @click.stop
      @keydown.stop
    >
      <slot name="action" />
    </span>
  </component>
</template>

<script setup>
import { computed, inject, ref, useSlots } from 'vue'
import ZnAvatar from '../media/ZnAvatar.vue'
import ZnIcon from '../media/ZnIcon.vue'

/**
 * ZnListItem — elemento de lista Material You.
 *
 * Anatomía: zona inicial opcional (checkbox, avatar, icono o texto corto),
 * cuerpo con etiqueta y texto de apoyo, texto final opcional y una acción a la
 * derecha. Las tres zonas admiten slots (`#leading`, `#supporting`,
 * `#trailing`, `#action`) para casos propios; la acción nunca dispara el click
 * del elemento.
 *
 * `clickable` lo hace enfocable y activable con Enter/Espacio; en el menú de
 * `ZnSelect` no se usa, porque el teclado lo maneja el propio select.
 */
const props = defineProps({
  /** Etiqueta del contenedor (`li`, `div`…). */
  tag: { type: String, default: 'li' },
  /** Texto principal. */
  label: { type: String, default: '' },
  /** Segunda línea (email, fecha, detalle). */
  supportingText: { type: String, default: '' },
  /** Texto corto inicial, sin caja (por ejemplo una fecha). */
  leadingText: { type: String, default: '' },
  /** Imagen inicial: URL o base64 (se recorta en círculo de 40px). */
  avatar: { type: String, default: '' },
  /** Icono Material inicial. */
  icon: { type: String, default: '' },
  /** Texto final (importe, estado). */
  trailingText: { type: String, default: '' },
  /** Caja de selección al inicio (patrón de menú multiopción). */
  checkbox: { type: Boolean, default: false },
  /** Marca la caja de selección como marcada. */
  checked: { type: Boolean, default: false },
  /** Fondo de elemento seleccionado (`secondary-container`). */
  selected: { type: Boolean, default: false },
  /** Deshabilita aspecto e interacción. */
  disabled: { type: Boolean, default: false },
  /** Habilita foco, Enter/Espacio y estado hover. */
  clickable: { type: Boolean, default: false },
  /** Fuerza el número de líneas (1, 2 o 3); por defecto lo deduce. */
  lines: { type: Number, default: 0 },
  /**
   * Filas más bajas y con menos relleno. Sin indicarlo hereda el `condensed`
   * de `ZnList`; `false` lo desactiva para este item.
   */
  condensed: { type: Boolean, default: undefined }
})

const slots = useSlots()

const inheritedCondensed = inject('znListCondensed', ref(false))
const isCondensed = computed(() => props.condensed ?? inheritedCondensed.value)

const hasLeading = computed(
  () => Boolean(slots.leading) || props.checkbox || Boolean(props.avatar) ||
    Boolean(props.icon) || Boolean(props.leadingText)
)

const lines = computed(() => {
  if (props.lines) return props.lines
  return props.supportingText || slots.supporting ? 2 : 1
})

function onKeydown(event) {
  if (!props.clickable || props.disabled) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  event.currentTarget.click()
}
</script>

<style scoped>
.zn-list-item {
  display: flex;
  align-items: center;
  gap: 16px;
  box-sizing: border-box;
  min-height: 56px;
  margin: 0;
  padding: 8px 16px;
  border: none;
  background: transparent;
  color: var(--md-on-surface);
  font-family: 'Roboto', sans-serif;
  font-size: 1rem;
  line-height: 24px;
  text-align: start;
  text-decoration: none;
}

.zn-list-item--2-line {
  min-height: 72px;
}

.zn-list-item--3-line {
  align-items: flex-start;
  min-height: 88px;
}

/* Densidad compacta: filas de datos, sin llegar a la altura de un menú. */
.zn-list-item--condensed {
  gap: 12px;
  min-height: 40px;
  padding: 4px 12px;
}

.zn-list-item--condensed.zn-list-item--2-line {
  min-height: 56px;
}

.zn-list-item--condensed.zn-list-item--3-line {
  min-height: 72px;
}

.zn-list-item--clickable {
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.zn-list-item--clickable:hover {
  background-color: color-mix(in srgb, var(--md-on-surface) 8%, transparent);
}

.zn-list-item--clickable:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: -2px;
}

.zn-list-item--selected {
  background-color: var(--md-secondary-container);
  color: var(--md-on-secondary-container);
}

.zn-list-item--disabled {
  color: var(--md-on-surface-variant);
  cursor: not-allowed;
  opacity: 0.38;
}

.zn-list-item__leading {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-width: 24px;
}

.zn-list-item__leading-text {
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
  line-height: 1.1;
  white-space: nowrap;
}

.zn-list-item__checkbox {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 18px;
  height: 18px;
  border: 2px solid var(--md-outline);
  border-radius: 2px;
  color: var(--md-on-primary);
}

.zn-list-item__checkbox--checked {
  border-color: var(--md-primary);
  background-color: var(--md-primary);
}

.zn-list-item__content {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
}

.zn-list-item__label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.zn-list-item__supporting {
  overflow: hidden;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 20px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.zn-list-item--selected .zn-list-item__supporting {
  color: inherit;
  opacity: 0.85;
}

.zn-list-item__trailing {
  flex: none;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 20px;
  white-space: nowrap;
}

.zn-list-item__trailing:empty {
  display: none;
}

.zn-list-item__action {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
}
</style>
