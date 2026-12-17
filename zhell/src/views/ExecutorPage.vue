<template>
  <template v-if="showLayout">
    <ZnMasterSlaveLayout :view-key="store.selectedListId ?? ''">
      <template #master>
        <ZnScreen :subtitle="t('executor.navLabel')">
          <template #title>
            <CollectionSelector
              :project-name="store.spec.projectName"
              :title="store.spec.displayName"
              route-name="executor"
            />
          </template>
          <template #actions>
            <div class="master-user"><UserMenu /></div>
          </template>
          <nav :aria-label="t('executor.navLabel')">
            <div v-for="type in store.types" :key="type.id" class="nav-group">
              <p class="nav-group__title">{{ type.name || t('editor.newTypeName') }}</p>
              <button
                v-for="list in store.listsForType(type.id)"
                :key="list.id"
                type="button"
                role="link"
                class="nav-item"
                :aria-current="store.selectedListId === list.id ? 'page' : undefined"
                @click="store.selectList(list.id)"
              >
                <ZnIcon :name="list.isDefault ? 'folder' : 'list'" :size="20" />
                <span>{{ listName(list) }}</span>
              </button>
            </div>

            <router-link
              v-if="canEdit"
              :to="{ name: 'editor', params: { projectName } }"
              class="nav-link nav-link--secondary"
            >
              <ZnIcon name="edit" :size="20" />
              <span>{{ t('executor.goEditor') }}</span>
            </router-link>
          </nav>
        </ZnScreen>
      </template>

      <ZnScreen :title="selectedListName || store.selectedType?.name || ''" :subtitle="slaveSubtitle">
        <template #actions>
          <ZnButton v-if="store.canCreate" variant="filled" @click="openCreate">
            <template #icon>
              <ZnIcon name="add" :size="18" />
            </template>
            {{ t('executor.newDocument') }}
          </ZnButton>
          <div class="slave-user"><UserMenu /></div>
        </template>

        <div class="executor-page">
          <ZnAlert v-if="store.docError" variant="error" :dismissible="false">{{ t(store.docError) }}</ZnAlert>

          <div v-if="activeFilters.length > 0" class="filters-summary">
            <span class="filters-summary__label">{{ t('executor.filtersTitle') }}</span>
            <ZnChip
              v-for="(filter, index) in activeFilters"
              :key="index"
              variant="assist"
              size="small"
              :label="filter"
            />
          </div>

          <p v-if="store.documentsLoading" class="state-text">
            {{ t('executor.loadingDocuments') }}
          </p>

          <ZnDataGrid
            v-else
            :data="store.visibleDocuments"
            :columns="columns"
            :show-filters="false"
            :show-pagination="true"
            :page-size="10"
            :label="t('executor.gridLabel')"
            :empty-text="t('executor.gridEmpty')"
            :no-results-text="t('executor.gridNoResults')"
            empty-icon="inbox"
          />
        </div>
      </ZnScreen>
    </ZnMasterSlaveLayout>

    <DocumentDialog
      v-model="documentDialogOpen"
      :type="store.selectedType"
      :document="editingDocument"
      :saving="store.saving"
      @submit="submitDocument"
    />

    <DocumentDetailDialog
      v-model="detailOpen"
      :type="store.selectedType"
      :document="detailDocument"
      :can-edit="store.canUpdate"
      :can-delete="store.canDelete"
      @edit="editFromDetail"
      @delete="deleteFromDetail"
    />
  </template>

  <ZnScreen v-else :title="stateTitle" :subtitle="t('app.title')">
    <template #actions>
      <ZnButton variant="text" @click="goHome">
        <template #icon>
          <ZnIcon name="arrow_back" :size="18" />
        </template>
        {{ t('executor.backHome') }}
      </ZnButton>
    </template>

    <div class="state">
      <p v-if="store.loading" class="state-text">{{ t('executor.loading') }}</p>

      <ZnAlert v-else-if="store.error && !store.spec" variant="error" :dismissible="false">
        {{ t(store.error) }}
      </ZnAlert>

      <EmptyState
        v-else-if="store.spec && (!canView || !store.canRead)"
        icon="lock"
        :title="t('executor.accessDeniedTitle')"
        :description="t('executor.accessDeniedMessage')"
        :action-label="t('executor.backHome')"
        action-icon="arrow_back"
        @action="goHome"
      />

      <EmptyState
        v-else-if="store.spec && store.types.length === 0"
        icon="view_list"
        :title="t('executor.noTypesTitle')"
        :description="t('executor.noTypesMessage')"
        :action-label="canEdit ? t('executor.goEditor') : t('executor.backHome')"
        :action-icon="canEdit ? 'edit' : 'arrow_back'"
        @action="onEmptyAction"
      />

      <EmptyState
        v-else-if="!store.spec"
        icon="error"
        :title="t('executor.notFound')"
        :action-label="t('executor.backHome')"
        action-icon="arrow_back"
        @action="goHome"
      />
    </div>
  </ZnScreen>
</template>

<script setup>
import { computed, h, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  ZnAlert,
  ZnButton,
  ZnChip,
  ZnIcon,
  ZnMasterSlaveLayout,
  ZnScreen,
  useDialogs
} from '@zn-apps/ui-core'
import { ZnDataGrid } from '@zn-apps/ui-data-grid'
import { i18n } from '../i18n/index.js'
import { useExecutorStore } from '../stores/executor.js'
import { useSessionStore } from '../stores/session.js'
import { canEditCollection, canViewCollection } from '../helpers/permissions.js'
import { VALUELESS_OPERATORS } from '../helpers/filters.js'
import { listDisplayName } from '../helpers/spec.js'
import EmptyState from '../components/EmptyState.vue'
import CollectionSelector from '../components/CollectionSelector.vue'
import UserMenu from '../components/UserMenu.vue'
import { useCatalogStore } from '../stores/catalog.js'
import DocumentDialog from '../components/executor/DocumentDialog.vue'
import DocumentDetailDialog from '../components/executor/DocumentDetailDialog.vue'

const props = defineProps({
  projectName: { type: String, required: true }
})

const t = (...args) => i18n.global.t(...args)
const locale = computed(() => i18n.global.locale.value)
const router = useRouter()
const { confirm } = useDialogs()
const store = useExecutorStore()
const session = useSessionStore()
const catalog = useCatalogStore()

const documentDialogOpen = ref(false)
const editingDocument = ref(null)
const detailOpen = ref(false)
const detailDocument = ref(null)

const context = computed(() =>
  store.spec ? { createdBy: store.spec.createdBy, permissions: store.spec.permissions } : null
)

const canView = computed(() => Boolean(context.value) && canViewCollection(context.value, session.user))
const canEdit = computed(() => Boolean(context.value) && canEditCollection(context.value, session.user))

const showLayout = computed(() =>
  Boolean(store.spec) &&
  !store.loading &&
  canView.value &&
  store.canRead &&
  store.types.length > 0
)

const stateTitle = computed(() => store.spec?.displayName || t('app.title'))

const selectedList = computed(() => store.selectedList)

function listName(list) {
  const type = store.types.find((item) => item.id === list?.typeId)
  return listDisplayName(list, type, locale.value)
}

const selectedListName = computed(() => {
  if (!selectedList.value) return ''
  const type = store.selectedType ?? store.types.find((item) => item.id === selectedList.value.typeId)
  return listDisplayName(selectedList.value, type, locale.value)
})

const slaveSubtitle = computed(() => {
  if (!store.selectedType) return ''
  return `${store.selectedType.name} · ${t('executor.summary', {
    shown: store.visibleDocuments.length,
    total: store.documents.length
  })}`
})

const activeFilters = computed(() => {
  const list = store.selectedList
  if (!list || list.isDefault) return []
  return (list.filters ?? []).map((filter) => {
    const field = fieldLabel(filter.field)
    const operator = t(`common.operatorLabels.${filter.operator}`)
    if (VALUELESS_OPERATORS.includes(filter.operator)) {
      return t('executor.filterChipNoValue', { field, operator })
    }
    return t('executor.filterChip', {
      field,
      operator,
      value: filterValueLabel(filter.field, filter.value)
    })
  })
})

const columns = computed(() => {
  const type = store.selectedType
  const customColumns = (type?.fields ?? []).map((field) => ({
    key: `data.${field.key}`,
    label: field.label || field.key,
    type: field.type,
    options: field.options,
    sortable: false
  }))

  return [
    { key: 'name', label: t('executor.fields.name'), type: 'text', sortable: true },
    ...customColumns,
    {
      key: 'actions',
      label: t('executor.columns.actions'),
      type: 'custom-render',
      width: '72px',
      render: (row) => h(
        ZnButton,
        {
          variant: 'text',
          iconOnly: true,
          'aria-label': t('executor.view'),
          title: t('executor.view'),
          onClick: (event) => {
            event?.stopPropagation?.()
            openDetail(row)
          }
        },
        () => h(ZnIcon, { name: 'visibility', size: 20 })
      )
    }
  ]
})

function fieldLabel(key) {
  const custom = (store.selectedType?.fields ?? []).find((field) => field.key === key)
  if (custom) return custom.label || custom.key
  return t(`common.fields.${key}`)
}

function filterValueLabel(key, value) {
  const field = (store.selectedType?.fields ?? []).find((item) => item.key === key)
  const match = field?.options?.find((option) => option.value === value)
  if (match) return match.label
  return value
}

function openCreate() {
  editingDocument.value = null
  documentDialogOpen.value = true
}

function openDetail(document) {
  detailDocument.value = document
  detailOpen.value = true
}

function resetDialogs() {
  documentDialogOpen.value = false
  editingDocument.value = null
  detailOpen.value = false
  detailDocument.value = null
}

async function submitDocument(draft) {
  const result = editingDocument.value
    ? await store.updateDocumentFromDraft(editingDocument.value.id, draft)
    : await store.createDocumentFromDraft(draft)
  if (result?.ok) resetDialogs()
}

function editFromDetail(document) {
  detailOpen.value = false
  detailDocument.value = null
  editingDocument.value = document
  documentDialogOpen.value = true
}

async function deleteFromDetail(document) {
  const accepted = await confirm(
    t('executor.deleteMessage', { name: document.name }),
    {
      title: t('executor.deleteTitle'),
      confirmText: t('executor.delete'),
      cancelText: t('common.cancel')
    }
  )
  if (!accepted) return
  const removed = await store.removeDocument(document.id)
  if (removed) resetDialogs()
}

function goHome() {
  router.push({ name: 'home' })
}

function onEmptyAction() {
  if (canEdit.value) {
    router.push({ name: 'editor', params: { projectName: props.projectName } })
  } else {
    goHome()
  }
}

watch(
  () => [store.selectedTypeId, store.selectedListId],
  () => resetDialogs()
)

// Si el usuario cambia y recupera el acceso a la colección ya cargada, inicializa
// la primera lista sin obligar a recargar la página.
watch(
  () => store.canRead && canView.value,
  (allowed) => {
    if (allowed && !store.selectedTypeId && store.types.length > 0) store.selectInitial()
  }
)

onMounted(() => {
  catalog.load()
  store.load(props.projectName)
})

watch(() => props.projectName, (name) => {
  if (name) {
    resetDialogs()
    store.load(name, { force: true })
  }
})
</script>

<style scoped>
.executor-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.nav-link,
.nav-item {
  gap: 12px;
}

.nav-item {
  width: 100%;
  border: 0;
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.nav-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
}

.nav-group__title {
  margin: 8px 0 2px;
  padding: 0 16px;
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.nav-link--secondary {
  margin-top: auto;
}

.master-user {
  display: none;
}

.slave-user {
  display: inline-flex;
  margin-left: 12px;
}

@media (max-width: 768px) {
  .master-user {
    display: inline-flex;
  }

  .slave-user {
    display: none;
  }
}

.filters-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.filters-summary__label {
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  font-weight: 500;
}

.state {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px 0;
}

.state-text {
  margin: 0;
  padding: 32px 16px;
  color: var(--md-on-surface-variant);
  text-align: center;
}
</style>
