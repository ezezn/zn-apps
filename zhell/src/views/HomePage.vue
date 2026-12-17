<template>
  <ZnScreen :title="t('app.title')" :subtitle="t('home.subtitle')">
    <template #icon>
      <ZnIcon name="folder" :size="24" />
    </template>
    <template #actions>
      <ZnButton v-if="canCreate" variant="filled" @click="openCreate">
        <template #icon>
          <ZnIcon name="add" :size="18" />
        </template>
        <span>{{ t('home.newCollection') }}</span>
      </ZnButton>
      <UserMenu />
    </template>

    <div class="home">
      <ZnAlert v-if="catalog.error" variant="error" :dismissible="false">{{ t(catalog.error) }}</ZnAlert>

      <p v-if="catalog.loading" class="state">{{ t('home.loading') }}</p>

      <EmptyState
        v-else-if="visibleCollections.length === 0"
        icon="folder"
        :title="t('home.emptyTitle')"
        :description="canCreate ? t('home.emptyMessage') : t('home.noCreateRole')"
        :action-label="canCreate ? t('home.newCollection') : ''"
        action-icon="add"
        @action="openCreate"
      />

      <div v-else class="cards">
        <ZnCard
          v-for="collection in visibleCollections"
          :key="collection.projectName"
          variant="outlined"
          :title="collection.displayName"
        >
          <div class="card">
            <p v-if="collection.description" class="card__description">
              {{ collection.description }}
            </p>

            <p class="card__meta">
              {{ t('home.createdBy', { name: collection.createdBy }) }}
            </p>

            <div class="card__actions">
              <ZnButton
                variant="filled"
                :disabled="!canRead(collection)"
                @click="openCollection(collection)"
              >
                <template #icon>
                  <ZnIcon name="visibility" :size="18" />
                </template>
                {{ t('home.open') }}
              </ZnButton>
              <ZnButton
                v-if="canEdit(collection)"
                variant="outlined"
                @click="editCollection(collection)"
              >
                <template #icon>
                  <ZnIcon name="edit" :size="18" />
                </template>
                {{ t('home.edit') }}
              </ZnButton>
            </div>
          </div>
        </ZnCard>
      </div>
    </div>

    <ZnDialog
      v-model="createOpen"
      :title="t('home.createTitle')"
      max-width="620px"
    >
      <p class="hint">{{ t('home.createHint') }}</p>
      <div class="form">
        <ZnSingleLineText
          v-model="form.displayName"
          :label="t('home.displayName')"
          variant="outlined"
          required
          :error="formError"
        />
        <ZnMultilineText
          v-model="form.description"
          :label="t('home.description')"
          :hint="t('home.descriptionHint')"
          variant="outlined"
          :rows="2"
        />
        <ZnSingleLineText
          v-model="form.initialTypeName"
          :label="t('home.initialTypeName')"
          variant="outlined"
        />
      </div>

      <template #actions>
        <ZnButton variant="text" :disabled="catalog.saving" @click="createOpen = false">
          {{ t('common.cancel') }}
        </ZnButton>
        <ZnButton variant="filled" :disabled="catalog.saving" @click="submitCreate">
          {{ catalog.saving ? t('home.creating') : t('home.create') }}
        </ZnButton>
      </template>
    </ZnDialog>
  </ZnScreen>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ZnAlert,
  ZnButton,
  ZnCard,
  ZnDialog,
  ZnIcon,
  ZnMultilineText,
  ZnScreen,
  ZnSingleLineText
} from '@zn-apps/ui-core'
import { i18n } from '../i18n/index.js'
import { useCatalogStore } from '../stores/catalog.js'
import { useSessionStore } from '../stores/session.js'
import {
  canEditCollection,
  canUseData,
  canViewCollection
} from '../helpers/permissions.js'
import EmptyState from '../components/EmptyState.vue'
import UserMenu from '../components/UserMenu.vue'

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const catalog = useCatalogStore()
const session = useSessionStore()

const createOpen = ref(false)
const formError = ref('')
const form = reactive({
  displayName: '',
  description: '',
  initialTypeName: ''
})

const visibleCollections = computed(() =>
  catalog.collections.filter((collection) => canViewCollection(collection, session.user))
)

const canCreate = computed(() => session.canCreateCollections)

function canRead(collection) {
  return canUseData(collection, 'read', session.user)
}

function canEdit(collection) {
  return canEditCollection(collection, session.user)
}

function openCollection(collection) {
  router.push({ name: 'executor', params: { projectName: collection.projectName } })
}

function editCollection(collection) {
  router.push({ name: 'editor', params: { projectName: collection.projectName } })
}

function openCreate() {
  if (!canCreate.value) return
  form.displayName = ''
  form.description = ''
  form.initialTypeName = t('home.defaultTypeName')
  formError.value = ''
  createOpen.value = true
}

async function submitCreate() {
  const displayName = String(form.displayName ?? '').trim()
  if (!displayName) {
    formError.value = t('errors.required')
    return
  }
  formError.value = ''
  const result = await catalog.createCollection({
    displayName,
    description: String(form.description ?? '').trim(),
    typeName: String(form.initialTypeName ?? '').trim() || t('home.defaultTypeName'),
    locale: i18n.global.locale.value,
    createdBy: session.user.id
  })
  if (!result) return
  createOpen.value = false
  router.push({ name: 'editor', params: { projectName: result.entry.projectName } })
}

onMounted(() => {
  catalog.load()
})
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 620px;
  margin: 0 auto;
}

.state {
  margin: 0;
  padding: 32px 16px;
  color: var(--md-on-surface-variant);
  text-align: center;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.card__description {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}


.card__meta {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
}


.card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.hint {
  margin: 0 0 16px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
