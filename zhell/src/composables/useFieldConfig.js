import { computed } from 'vue'
import { normalizeAttributeConfig } from '../helpers/attributeTypes.js'

/**
 * Estado compartido por los configuradores de campo: parte de la configuración
 * por defecto del tipo de atributo (`attribute-types.json`), lee valores por
 * grupo (`behavior`, `validation`, `visualization`) y emite la configuración
 * completa actualizada. Así cualquier configurador nuevo sólo necesita declarar
 * sus controles.
 */
export function useFieldConfigurator(props, emit) {
  const config = computed(() => normalizeAttributeConfig(props.type, props.modelValue || {}))

  function valueOf(group, key, fallback = '') {
    const value = config.value?.[group]?.[key]
    return value === undefined || value === null ? fallback : value
  }

  function set(group, key, value) {
    const next = normalizeAttributeConfig(props.type, props.modelValue || {})
    next[group] = { ...(next[group] || {}), [key]: value }
    emit('update:modelValue', next)
  }

  return { config, valueOf, set }
}
