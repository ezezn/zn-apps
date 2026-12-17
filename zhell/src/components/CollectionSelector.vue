<template>
  <div ref="rootRef" class="collection-selector">
    <button
      type="button"
      class="collection-selector__trigger"
      :aria-label="t('common.switchCollection')"
      :title="t('common.switchCollection')"
      aria-haspopup="menu"
      :aria-expanded="open ? 'true' : 'false'"
      @click="toggle"
    >
      <span class="collection-selector__title">{{ title }}</span>
      <ZnIcon name="arrow_drop_down" :size="24" class="collection-selector__caret" :class="{ 'collection-selector__caret--open': open }" />
    </button>

    <div v-if="open" class="collection-selector__panel" role="menu">
      <button
        v-for="collection in others"
        :key="collection.projectName"
        type="button"
        role="menuitem"
        class="collection-selector__item"
        @click="selectCollection(collection)"
      >
        <ZnIcon name="folder" :size="18" />
        <span class="collection-selector__item-label">{{ collection.displayName }}</span>
      </button>

      <p v-if="others.length === 0" class="collection-selector__empty">
        {{ t('common.noOtherCollections') }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ZnIcon } from '@zn-apps/ui-core'
import { i18n } from '../i18n/index.js'
import { useCatalogStore } from '../stores/catalog.js'
import { useSessionStore } from '../stores/session.js'
import { canViewCollection } from '../helpers/permissions.js'

const props = defineProps({
  projectName: { type: String, default: '' },
  title: { type: String, default: '' },
  /** Ruta a la que se navega al elegir otra colección. */
  routeName: {
    type: String,
    default: 'executor',
    validator: (value) => ['editor', 'executor'].includes(value)
  }
})

const t = (...args) => i18n.global.t(...args)
const router = useRouter()
const catalog = useCatalogStore()
const session = useSessionStore()

const open = ref(false)
const rootRef = ref(null)

const others = computed(() =>
  catalog.collections.filter((collection) =>
    collection.projectName !== props.projectName &&
    canViewCollection(collection, session.user)
  )
)

function toggle() {
  open.value = !open.value
}

function close() {
  open.value = false
}

function selectCollection(collection) {
  close()
  if (!collection || collection.projectName === props.projectName) return
  router.push({ name: props.routeName, params: { projectName: collection.projectName } })
}

function onDocumentPointerDown(event) {
  if (!open.value) return
  if (rootRef.value && !rootRef.value.contains(event.target)) close()
}

function onDocumentKeydown(event) {
  if (open.value && event.key === 'Escape') close()
}

watch(open, (value) => {
  if (typeof document === 'undefined') return
  if (value) {
    document.addEventListener('pointerdown', onDocumentPointerDown)
    document.addEventListener('keydown', onDocumentKeydown)
  } else {
    document.removeEventListener('pointerdown', onDocumentPointerDown)
    document.removeEventListener('keydown', onDocumentKeydown)
  }
})

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onDocumentKeydown)
})

watch(() => props.projectName, close)
</script>

<style scoped>
.collection-selector {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  width: 100%;
  max-width: 100%;
  min-width: 0;
}

.collection-selector__trigger {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: flex-start;
  gap: 2px;
  width: 100%;
  min-width: 0;
  padding: 4px 4px 4px 8px;
  margin-left: -8px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.collection-selector__trigger:hover,
.collection-selector__trigger[aria-expanded='true'] {
  background: color-mix(in srgb, var(--md-on-surface) 8%, transparent);
}

.collection-selector__trigger:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.collection-selector__title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.collection-selector__caret {
  flex: 0 0 auto;
  color: var(--md-on-surface-variant);
  transition: transform 0.15s ease;
}

.collection-selector__caret--open {
  transform: rotate(180deg);
}

.collection-selector__panel {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: min(260px, calc(100vw - 32px));
  padding: 8px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 16px;
  background: var(--md-surface-container);
  color: var(--md-on-surface);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16);
}

.collection-selector__item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}

.collection-selector__item:hover {
  background: color-mix(in srgb, var(--md-on-surface) 8%, transparent);
}

.collection-selector__item:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.collection-selector__item-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.collection-selector__empty {
  margin: 0;
  padding: 8px 12px;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
}
</style>
