<template>
  <div class="field-configurator">
    <component
      :is="configurator"
      v-if="configurator"
      :type="type"
      :model-value="modelValue"
      :lists="lists"
      :document-types="documentTypes"
      @update:model-value="$emit('update:modelValue', $event)"
    />
    <p v-else class="field-configurator__empty">{{ t('editor.fieldConfig.noSpecific') }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getFieldConfigurator } from './fieldConfiguratorRegistry.js'

const props = defineProps({
  /** Tipo de atributo (`single-line-text`, `number`…). */
  type: { type: String, required: true },
  /** Configuración del campo (`{ behavior, validation, visualization }`). */
  modelValue: { type: Object, default: () => ({}) },
  /** Listas de la colección, para fuentes de opciones y selectores de documento. */
  lists: { type: Array, default: () => [] },
  /** Tipos de documento de la colección, para restringir el selector de documento. */
  documentTypes: { type: Array, default: () => [] }
})

defineEmits(['update:modelValue'])
const { t } = useI18n()

const configurator = computed(() => getFieldConfigurator(props.type))
</script>

<style scoped>
.field-configurator {
  min-width: 0;
}

.field-configurator__empty {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
}
</style>
