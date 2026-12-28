<template>
  <template v-if="showLayout">
    <ZnMasterSlaveLayout :view-key="store.selectedKey">
      <template #master>
        <ZnScreen :subtitle="t('editor.masterSubtitle')">
          <template #title>
            <CollectionSelector
              :project-name="store.spec.projectName"
              :title="store.spec.displayName || t('editor.titleFallback')"
              route-name="editor"
            />
          </template>
          <template #actions>
            <div class="master-user"><UserMenu /></div>
          </template>
          <nav :aria-label="t('editor.navLabel')">
            <button
              type="button"
              role="link"
              class="nav-item"
              :aria-current="store.selectedKey === 'general' ? 'page' : undefined"
              @click="store.select('general')"
            >
              <ZnIcon name="settings" :size="20" />
              <span>{{ t('editor.general') }}</span>
            </button>

            <div class="nav-group">
              <p class="nav-group__title">{{ t('editor.types') }}</p>
              <button
                v-for="type in store.spec.documentTypes"
                :key="type.id"
                type="button"
                role="link"
                class="nav-item"
                :aria-current="store.selectedKey === `type:${type.id}` ? 'page' : undefined"
                @click="store.select(`type:${type.id}`)"
              >
                <ZnIcon name="description" :size="20" />
                <span>{{ type.name || t('editor.newTypeName') }}</span>
              </button>
              <button type="button" role="link" class="nav-item nav-item--add" @click="addType">
                <ZnIcon name="add" :size="20" />
                <span>{{ t('editor.addType') }}</span>
              </button>
            </div>

            <div class="nav-group">
              <p class="nav-group__title">{{ t('editor.lists') }}</p>
              <button
                v-for="list in store.spec.lists"
                :key="list.id"
                type="button"
                role="link"
                class="nav-item"
                :aria-current="store.selectedKey === `list:${list.id}` ? 'page' : undefined"
                @click="store.select(`list:${list.id}`)"
              >
                <ZnIcon :name="list.isDefault ? 'folder' : 'list'" :size="20" />
                <span>{{ listName(list) || t('editor.newListName') }}</span>
              </button>
              <button
                type="button"
                role="link"
                class="nav-item nav-item--add"
                :disabled="store.spec.documentTypes.length === 0"
                @click="addList"
              >
                <ZnIcon name="add" :size="20" />
                <span>{{ t('editor.addList') }}</span>
              </button>
              <p v-if="store.spec.documentTypes.length === 0" class="nav-group__hint">
                {{ t('editor.listNeedsType') }}
              </p>
            </div>

            <button
              type="button"
              role="link"
              class="nav-item"
              :aria-current="store.selectedKey === 'permissions' ? 'page' : undefined"
              @click="store.select('permissions')"
            >
              <ZnIcon name="lock" :size="20" />
              <span>{{ t('editor.permissions') }}</span>
            </button>

            <button
              type="button"
              role="link"
              class="nav-link nav-link--secondary"
              :disabled="store.dirty"
              :title="store.dirty ? t('editor.goExecutorDirtyHint') : t('editor.goExecutor')"
              @click="goExecutor"
            >
              <ZnIcon name="play_arrow" :size="20" />
              <span>{{ t('editor.goExecutor') }}</span>
            </button>
          </nav>
        </ZnScreen>
      </template>

      <ZnScreen :title="slaveTitle" :subtitle="store.spec.displayName">
        <template #actions>
          <span v-if="store.dirty" class="dirty-badge">{{ t('editor.unsaved') }}</span>
          <ZnButton
            variant="filled"
            :disabled="!store.dirty || store.hasErrors || store.saving"
            @click="save"
          >
            <template #icon>
              <ZnIcon name="save" :size="18" />
            </template>
            {{ store.saving ? t('editor.saving') : t('editor.save') }}
          </ZnButton>
          <div class="slave-user"><UserMenu /></div>
        </template>

        <div class="editor-page">
          <ZnAlert v-if="store.error" variant="error" :dismissible="false">{{ t(store.error) }}</ZnAlert>
          <ZnAlert
            v-if="store.notice"
            variant="success"
            :model-value="Boolean(store.notice)"
            @update:model-value="store.clearNotice()"
          >
            {{ t(store.notice) }}
          </ZnAlert>
          <ZnAlert v-if="store.dirty && store.hasErrors" variant="warning" :dismissible="false">
            {{ t('editor.fixErrors') }}
          </ZnAlert>

          <GeneralPanel v-if="store.selectedKey === 'general'" />
          <PermissionsPanel v-else-if="store.selectedKey === 'permissions'" />
          <TypePanel
            v-else-if="store.selectedKey.startsWith('type:')"
            :key="store.selectedKey"
            :type-id="store.selectedKey.slice('type:'.length)"
          />
          <ListPanel
            v-else-if="store.selectedKey.startsWith('list:')"
            :key="store.selectedKey"
            :list-id="store.selectedKey.slice('list:'.length)"
          />
        </div>
      </ZnScreen>
    </ZnMasterSlaveLayout>
  </template>

  <ZnScreen v-else :title="stateTitle" :subtitle="t('app.title')">
    <template #actions>
      <ZnButton variant="text" @click="goHome">
        <template #icon>
          <ZnIcon name="arrow_back" :size="18" />
        </template>
        {{ t('editor.backHome') }}
      </ZnButton>
    </template>

    <PageStatus
      :loading="store.loading"
      :loading-text="t('editor.loading')"
      :error="store.error && !store.spec ? t(store.error) : ''"
    >
      <EmptyState
        v-if="store.spec && !store.canEdit"
        icon="lock"
        :title="t('editor.accessDeniedTitle')"
        :description="t('editor.accessDeniedMessage')"
        :action-label="t('editor.backHomeAction')"
        action-icon="arrow_back"
        @action="goHome"
      />

      <EmptyState
        v-else-if="!store.spec"
        icon="error"
        :title="t('editor.notFound')"
        :action-label="t('editor.backHomeAction')"
        action-icon="arrow_back"
        @action="goHome"
      />
    </PageStatus>
  </ZnScreen>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ZnAlert, ZnButton, ZnIcon, ZnMasterSlaveLayout, ZnScreen } from '@zn-apps/ui-core'
import { useI18n } from 'vue-i18n'
import { useEditorStore } from '../stores/editor.js'
import { useCatalogStore } from '../stores/catalog.js'
import { listDisplayName } from '../helpers/spec.js'
import EmptyState from '../components/EmptyState.vue'
import PageStatus from '../components/PageStatus.vue'
import CollectionSelector from '../components/CollectionSelector.vue'
import UserMenu from '../components/UserMenu.vue'
import GeneralPanel from '../components/editor/GeneralPanel.vue'
import TypePanel from '../components/editor/TypePanel.vue'
import ListPanel from '../components/editor/ListPanel.vue'
import PermissionsPanel from '../components/editor/PermissionsPanel.vue'

const props = defineProps({
  projectName: { type: String, required: true }
})

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useEditorStore()
const catalog = useCatalogStore()

const showLayout = computed(() =>
  Boolean(store.spec) && store.canEdit && !store.loading
)

const stateTitle = computed(() => store.spec?.displayName || t('app.title'))

const slaveTitle = computed(() => {
  const key = store.selectedKey
  if (key === 'general') return t('editor.general')
  if (key === 'permissions') return t('editor.permissions')
  if (key.startsWith('type:')) {
    const type = store.spec?.documentTypes.find((item) => item.id === key.slice('type:'.length))
    return type?.name || t('editor.typeTitle')
  }
  if (key.startsWith('list:')) {
    const list = store.spec?.lists.find((item) => item.id === key.slice('list:'.length))
    return (list && listName(list)) || t('editor.listTitle')
  }
  return t('editor.general')
})

function listName(list) {
  const type = store.spec?.documentTypes.find((item) => item.id === list?.typeId)
  return listDisplayName(list, type, locale.value)
}

function addType() {
  store.addType({ name: t('editor.newTypeName') })
}

function addList() {
  const selectedTypeId = store.selectedKey.startsWith('type:')
    ? store.selectedKey.slice('type:'.length)
    : store.spec?.documentTypes[0]?.id
  store.addList({
    typeId: selectedTypeId ?? store.spec?.documentTypes[0]?.id ?? null,
    name: t('editor.newListName')
  })
}

function goHome() {
  router.push({ name: 'home' })
}

function goExecutor() {
  if (store.dirty) return
  router.push({ name: 'executor', params: { projectName: store.spec?.projectName || props.projectName } })
}

async function save() {
  const result = await store.save()
  if (result && result.spec.projectName !== route.params.projectName) {
    router.replace({ name: 'editor', params: { projectName: result.spec.projectName } })
  }
}

onMounted(() => {
  catalog.load()
  store.load(props.projectName)
})

watch(() => props.projectName, (name) => {
  if (name) store.load(name, { force: true })
})
</script>

<style scoped src="../styles/shell.css"></style>

<style scoped>
.editor-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.dirty-badge {
  margin-right: 12px;
  padding: 4px 10px;
  border-radius: 100px;
  background: var(--md-secondary-container);
  color: var(--md-on-secondary-container);
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
}

@media (max-width: 600px) {
  .dirty-badge {
    display: none;
  }
}
</style>
