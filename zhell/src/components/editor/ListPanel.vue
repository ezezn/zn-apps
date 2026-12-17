<template>
  <div v-if="list" class="panel">
    <ZnSection :title="t('editor.listTitle')" :columns="1">
      <div class="form-grid">
        <ZnSingleLineText
          :model-value="listLabel"
          :label="t('editor.listName')"
          variant="filled"
          required
          :disabled="list.isDefault"
          :error="errorFor(`list:${list.id}:name`)"
          @update:model-value="store.updateList(list.id, { name: $event })"
        />

        <ZnSelect
          :model-value="list.typeId"
          :label="t('editor.listType')"
          :options="typeOptions"
          variant="outlined"
          :disabled="list.isDefault"
          @update:model-value="store.updateList(list.id, { typeId: $event })"
        />

        <ZnAlert v-if="list.isDefault" variant="info">
          {{ t('editor.listDefaultHint') }}
        </ZnAlert>
      </div>
    </ZnSection>

    <ZnSection :title="t('editor.filtersTitle')" :columns="1">
      <p class="panel__hint">{{ t('editor.filtersHint') }}</p>

      <p v-if="list.isDefault || list.filters.length === 0" class="muted">
        {{ t('editor.filtersEmpty') }}
      </p>

      <div v-else class="filter-list">
        <div v-for="(filter, index) in list.filters" :key="index" class="filter-row">
          <ZnSelect
            :model-value="filter.field"
            :label="t('editor.filterField')"
            :options="fieldOptions"
            size="small"
            @update:model-value="store.updateListFilter(list.id, index, { field: $event })"
          />
          <ZnSelect
            :model-value="filter.operator"
            :label="t('editor.filterOperator')"
            :options="operatorOptions"
            size="small"
            @update:model-value="store.updateListFilter(list.id, index, { operator: $event })"
          />
          <ZnSelect
            v-if="operatorNeedsValue(filter.operator) && hasValueOptions(filter.field)"
            :model-value="filter.value"
            :label="t('editor.filterValue')"
            :options="valueOptions(filter.field)"
            size="small"
            @update:model-value="store.updateListFilter(list.id, index, { value: $event })"
          />
          <ZnSingleLineText
            v-else-if="operatorNeedsValue(filter.operator)"
            :model-value="filter.value"
            :label="t('editor.filterValue')"
            size="small"
            @update:model-value="store.updateListFilter(list.id, index, { value: $event })"
          />
          <span v-else class="filter-row__empty">{{ t('editor.noValueNeeded') }}</span>
          <ZnButton
            variant="text"
            icon-only
            :aria-label="t('editor.removeFilter')"
            :title="t('editor.removeFilter')"
            @click="store.removeListFilter(list.id, index)"
          >
            <ZnIcon name="delete" :size="20" />
          </ZnButton>
        </div>
      </div>

      <div v-if="!list.isDefault" class="filters-actions">
        <ZnButton variant="tonal" @click="store.addListFilter(list.id)">
          <template #icon>
            <ZnIcon name="add" :size="18" />
          </template>
          {{ t('editor.addFilter') }}
        </ZnButton>
      </div>
    </ZnSection>

    <ZnSection :title="t('editor.sortTitle')" :columns="2">
      <ZnSelect
        :model-value="list.sort.field"
        :label="t('editor.sortField')"
        :options="fieldOptions"
        variant="outlined"
        @update:model-value="store.updateList(list.id, { sort: { field: $event } })"
      />
      <ZnSelect
        :model-value="list.sort.direction"
        :label="t('editor.sortDirection')"
        :options="directionOptions"
        variant="outlined"
        @update:model-value="store.updateList(list.id, { sort: { direction: $event } })"
      />
    </ZnSection>

    <div v-if="!list.isDefault" class="danger-zone">
      <ZnButton variant="outlined" scheme="error" @click="askRemoveList">
        <template #icon>
          <ZnIcon name="delete" :size="18" />
        </template>
        {{ t('editor.deleteList') }}
      </ZnButton>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  ZnAlert,
  ZnButton,
  ZnIcon,
  ZnSection,
  ZnSelect,
  ZnSingleLineText,
  useDialogs
} from '@zn-apps/ui-core'
import { i18n } from '../../i18n/index.js'
import { useEditorStore } from '../../stores/editor.js'
import { FILTER_OPERATOR_LIST } from '../../helpers/filters.js'
import { filterableFields, listDisplayName, OPTION_FIELD_TYPES } from '../../helpers/spec.js'
import { operatorNeedsValue } from '../../helpers/documents.js'

const props = defineProps({
  listId: { type: String, required: true }
})

const t = (...args) => i18n.global.t(...args)
const locale = computed(() => i18n.global.locale.value)
const { confirm } = useDialogs()
const store = useEditorStore()

const list = computed(() =>
  store.spec?.lists.find((item) => item.id === props.listId) ?? null
)
const type = computed(() =>
  store.spec?.documentTypes.find((item) => item.id === list.value?.typeId) ?? null
)
const listLabel = computed(() =>
  listDisplayName(list.value, type.value, locale.value)
)

const typeOptions = computed(() =>
  (store.spec?.documentTypes ?? []).map((item) => ({ value: item.id, label: item.name || item.id }))
)

const fields = computed(() => filterableFields(type.value))

const fieldOptions = computed(() =>
  fields.value.map((field) => ({ value: field.key, label: fieldLabel(field.key) }))
)

const operatorOptions = computed(() =>
  FILTER_OPERATOR_LIST.map((operator) => ({
    value: operator,
    label: t(`common.operatorLabels.${operator}`)
  }))
)

const directionOptions = computed(() => [
  { value: 'asc', label: t('common.sortAsc') },
  { value: 'desc', label: t('common.sortDesc') }
])

function errorFor(key) {
  const code = store.validationErrors[key]
  return code ? t(`errors.${code}`) : ''
}

function fieldLabel(key) {
  const custom = (type.value?.fields ?? []).find((field) => field.key === key)
  if (custom) return custom.label || custom.key
  return t(`common.fields.${key}`)
}

function fieldType(key) {
  const predefined = fields.value.find((field) => field.key === key)
  if (predefined && ['name', 'createdAt', 'updatedAt', 'createdBy', 'id'].includes(key)) {
    return predefined.type
  }
  return type.value?.fields.find((field) => field.key === key)?.type ?? 'text'
}

function valueOptions(key) {
  const fieldTypeValue = fieldType(key)
  if (fieldTypeValue === 'switch' || fieldTypeValue === 'checkbox') {
    return [
      { value: 'true', label: t('common.yes') },
      { value: 'false', label: t('common.no') }
    ]
  }
  if (OPTION_FIELD_TYPES.includes(fieldTypeValue)) {
    const options = type.value?.fields.find((field) => field.key === key)?.options ?? []
    return options.map((option) => ({ value: option.value, label: option.label }))
  }
  return []
}

function hasValueOptions(key) {
  const fieldTypeValue = fieldType(key)
  return ['switch', 'checkbox'].includes(fieldTypeValue) || OPTION_FIELD_TYPES.includes(fieldTypeValue)
}

async function askRemoveList() {
  const accepted = await confirm(t('editor.deleteListMessage', { name: listLabel.value }), {
    title: t('editor.deleteListTitle'),
    confirmText: t('common.delete'),
    cancelText: t('common.cancel')
  })
  if (!accepted) return
  store.removeList(list.value.id)
}
</script>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.panel__hint {
  margin: 0 0 12px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}

.muted {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.filter-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
}

.filter-row__empty {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  text-align: center;
}

.filters-actions {
  padding-top: 12px;
}

.danger-zone {
  display: flex;
  justify-content: flex-start;
  padding: 8px 16px 24px;
}

@media (max-width: 640px) {
  .filter-row {
    grid-template-columns: 1fr;
  }
}
</style>
