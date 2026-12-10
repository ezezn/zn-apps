<script setup>
import { computed } from 'vue'
import { ZnChip, ZnRow } from '@zn-apps/ui-core'
import { ZnRichTextView } from '@zn-apps/ui-data-richtext'
import { ZnFileList, normalizeFiles } from '@zn-apps/ui-file'
import {
  FieldTypes,
  LabelPositions,
  fieldSpan,
  formatFieldValue,
  normalizeInputSize,
  optionLabel
} from '@zn-apps/ui-data-core'

const props = defineProps({
  modelValue: {
    type: [String, Number, Boolean, Object, Array],
    default: null
  },
  field: {
    type: Object,
    required: true
  },
  labelPosition: {
    type: String,
    default: LabelPositions.TOP
  },
  emptyText: { type: String, default: '—' },
  trueText: { type: String, default: 'Yes' },
  falseText: { type: String, default: 'No' },
  /** Escala heredada; `field.size` tiene prioridad. */
  size: { type: String, default: '' },
  /** Columnas efectivas de la sección para limitar `field.span`. */
  columns: { type: [Number, String], default: 1 }
})

const inline = computed(() => props.labelPosition === LabelPositions.INLINE)
const fieldSize = computed(() => normalizeInputSize(props.field.size ?? props.size))
const sizeClass = computed(() => `zn-view-field--${fieldSize.value}`)
const span = computed(() => fieldSpan(props.field, props.columns))
const spanClass = computed(() => (span.value > 1 ? `zn-span-${span.value}` : null))

/** Multiselect y listas se presentan como un conjunto de chips MD3. */
const isList = computed(
  () =>
    props.field.type === FieldTypes.MULTI_SELECT ||
    props.field.type === FieldTypes.LIST ||
    Array.isArray(props.modelValue)
)

const chipValues = computed(() => {
  if (!Array.isArray(props.modelValue)) return []
  return props.field.type === FieldTypes.MULTI_SELECT
    ? props.modelValue.map((value) => optionLabel(props.field.options, value))
    : props.modelValue.map((value) => String(value))
})

const hasChips = computed(() => isList.value && chipValues.value.length > 0)
const isRichText = computed(
  () => props.field.type === FieldTypes.RICHTEXT && String(props.modelValue ?? '').trim().length > 0
)
const isFile = computed(
  () => props.field.type === FieldTypes.FILE && props.modelValue != null && props.modelValue !== ''
)
const isColor = computed(
  () => props.field.type === FieldTypes.COLOR && props.modelValue != null && props.modelValue !== ''
)

/** Archivos del campo, con la misma forma que usa `ZnFileList`. */
const fileList = computed(() => {
  if (typeof props.modelValue === 'string') {
    return normalizeFiles({ name: props.modelValue, url: props.modelValue })
  }
  return normalizeFiles(props.modelValue)
})

const fileLayout = computed(() => (props.field.layout === 'grid' ? 'grid' : 'list'))

function openFile(file) {
  if (!file?.url) return
  window.open(file.url, '_blank')
}

const formattedValue = computed(() =>
  formatFieldValue(props.field, props.modelValue, {
    emptyText: props.emptyText,
    trueText: props.trueText,
    falseText: props.falseText
  })
)
</script>

<template>
  <ZnRow
    v-if="!field.hidden"
    padding="0"
    :gap="inline ? '8px' : '4px'"
    :direction="inline ? 'row' : 'column'"
    :align="inline ? 'baseline' : 'stretch'"
    :wrap="inline"
    :class="['zn-view-field', sizeClass, spanClass, { 'zn-view-field--inline': inline }]"
  >
    <span class="zn-field-label">{{ field.label }}</span>
    <ZnRichTextView
      v-if="isRichText"
      class="zn-field-rich"
      :model-value="String(modelValue)"
      :size="fieldSize"
    />
    <ZnFileList
      v-else-if="isFile"
      class="zn-field-file"
      :files="fileList"
      :layout="fileLayout"
      :preview="field.preview !== false"
      :downloadable="Boolean(field.downloadable)"
      @click="openFile"
    />
    <ZnRow
      v-else-if="isColor"
      padding="0"
      gap="8px"
      align="center"
      class="zn-field-color"
    >
      <span
        class="zn-field-color__swatch"
        :style="{ backgroundColor: String(modelValue) }"
        aria-hidden="true"
      />
      <span class="zn-field-value zn-field-color__hex">{{ formattedValue }}</span>
    </ZnRow>
    <span v-else-if="!hasChips" class="zn-field-value">{{ formattedValue }}</span>
    <ZnRow v-else padding="0" gap="4px" wrap class="zn-field-chips">
      <ZnChip
        v-for="(value, index) in chipValues"
        :key="`${value}-${index}`"
        variant="input"
        :label="value"
        :size="fieldSize"
      />
    </ZnRow>
    <span v-if="field.description" class="zn-field-description">{{ field.description }}</span>
  </ZnRow>
</template>

<style scoped>
.zn-view-field {
  min-width: 0;
}

.zn-field-label {
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.4;
}

.zn-view-field--inline .zn-field-label {
  flex: 0 0 auto;
  font-size: 0.875rem;
}

.zn-field-value {
  color: var(--md-on-background);
  font-size: 1rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.zn-field-rich {
  min-width: 0;
}

.zn-field-chips {
  min-width: 0;
}

.zn-field-color__swatch {
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  border: 1px solid var(--md-outline-variant);
}

.zn-field-color__hex {
  font-family: monospace;
  letter-spacing: 0.03em;
}

.zn-field-description {
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
  line-height: 1.4;
}

/* Escala de presentación alineada con los tamaños MD3 de los inputs. */
.zn-view-field--xsmall .zn-field-label {
  font-size: 0.6875rem;
}

.zn-view-field--xsmall .zn-field-value {
  font-size: 0.8125rem;
}

.zn-view-field--small .zn-field-label {
  font-size: 0.6875rem;
}

.zn-view-field--small .zn-field-value {
  font-size: 0.875rem;
}

.zn-view-field--large .zn-field-label {
  font-size: 0.8125rem;
}

.zn-view-field--large .zn-field-value {
  font-size: 1.125rem;
}

.zn-view-field--medium .zn-field-label {
  font-size: 0.75rem;
}

.zn-view-field--medium .zn-field-value {
  font-size: 1rem;
}

.zn-view-field--inline.zn-view-field--xsmall .zn-field-label {
  font-size: 0.75rem;
}

.zn-view-field--inline.zn-view-field--small .zn-field-label {
  font-size: 0.8125rem;
}

.zn-view-field--inline.zn-view-field--medium .zn-field-label {
  font-size: 0.875rem;
}

.zn-view-field--inline.zn-view-field--large .zn-field-label {
  font-size: 0.9375rem;
}
</style>
