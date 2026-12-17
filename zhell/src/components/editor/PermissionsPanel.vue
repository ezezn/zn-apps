<template>
  <div v-if="permissions" class="panel">
    <p class="panel__hint">{{ t('editor.permissionsHint') }}</p>
    <p class="owner">{{ t('editor.ownerLabel', { id: spec.createdBy }) }}</p>

    <ZnSection :title="t('editor.permissionView')" :columns="1">
      <p class="panel__hint">{{ t('editor.permissionViewHint') }}</p>
      <RuleEditor
        :rule="permissions.view"
        @update="store.updatePermission('view', $event)"
      />
    </ZnSection>

    <ZnSection :title="t('editor.permissionEdit')" :columns="1">
      <p class="panel__hint">{{ t('editor.permissionEditHint') }}</p>
      <RuleEditor
        :rule="permissions.edit"
        @update="store.updatePermission('edit', $event)"
      />
    </ZnSection>

    <ZnSection :title="t('editor.dataPermissionsTitle')" :columns="1">
      <p class="panel__hint">{{ t('editor.dataPermissionsHint') }}</p>
      <div class="data-rules">
        <div v-for="action in DATA_ACTIONS" :key="action" class="data-rule">
          <h3 class="data-rule__title">{{ t(`common.dataActions.${action}`) }}</h3>
          <p class="data-rule__hint">{{ t(`editor.dataActionHints.${action}`) }}</p>
          <RuleEditor
            :rule="permissions.data[action]"
            @update="store.updatePermission(null, $event, action)"
          />
        </div>
      </div>
    </ZnSection>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ZnSection } from '@zn-apps/ui-core'
import { i18n } from '../../i18n/index.js'
import { useEditorStore } from '../../stores/editor.js'
import { DATA_ACTIONS } from '../../helpers/permissions.js'
import RuleEditor from './RuleEditor.vue'

const t = (...args) => i18n.global.t(...args)
const store = useEditorStore()
const spec = computed(() => store.spec)
const permissions = computed(() => store.spec?.permissions ?? null)
</script>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.panel__hint {
  margin: 0 0 8px;
  color: var(--md-on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.5;
}

.owner {
  margin: 0 0 16px;
  padding: 8px 12px;
  border-radius: 12px;
  background: var(--md-surface-container-low);
  color: var(--md-on-surface);
  font-size: 0.875rem;
}

.data-rules {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.data-rule {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border: 1px solid var(--md-outline-variant, var(--md-outline));
  border-radius: 16px;
  background: var(--md-surface-container-low);
}

.data-rule__title {
  margin: 0;
  color: var(--md-on-surface);
  font-size: 1rem;
  font-weight: 500;
}

.data-rule__hint {
  margin: 0 0 4px;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  line-height: 1.4;
}
</style>
