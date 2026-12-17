<template>
  <div class="rule-editor">
    <ZnSelect
      :model-value="rule.scope"
      :label="t('editor.scope')"
      :options="scopeOptions"
      variant="outlined"
      @update:model-value="onScopeChange"
    />

    <div v-if="rule.scope === 'restricted'" class="rule-editor__users">
      <ZnDataForm
        :model-value="{ users: rule.users ?? [] }"
        :schema="usersSchema"
        live
        :show-actions="false"
        variant="outlined"
        @update:model-value="onUsersChange"
      />
      <p class="rule-editor__hint">{{ t('editor.usersHint') }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ZnSelect } from '@zn-apps/ui-core'
import { ZnDataForm } from '@zn-apps/ui-data-form'
import { FieldTypes } from '@zn-apps/ui-data-core'
import { i18n } from '../../i18n/index.js'
import { PERMISSION_SCOPES } from '../../helpers/permissions.js'

const props = defineProps({
  rule: { type: Object, required: true }
})

const emit = defineEmits(['update'])
const t = (...args) => i18n.global.t(...args)

const scopeOptions = computed(() =>
  PERMISSION_SCOPES.map((scope) => ({ value: scope, label: t(`common.scopes.${scope}`) }))
)

const usersSchema = computed(() => ({
  sections: [
    {
      layout: 1,
      fields: [
        {
          path: 'users',
          type: FieldTypes.LIST,
          label: t('editor.users')
        }
      ]
    }
  ]
}))

function onScopeChange(scope) {
  emit('update', {
    scope,
    users: scope === 'restricted' ? [...(props.rule.users ?? [])] : []
  })
}

function onUsersChange(value) {
  emit('update', {
    scope: props.rule.scope,
    users: Array.isArray(value?.users) ? value.users : []
  })
}
</script>

<style scoped>
.rule-editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rule-editor__hint {
  margin: 4px 0 0;
  color: var(--md-on-surface-variant);
  font-size: 0.8125rem;
  line-height: 1.4;
}
</style>
