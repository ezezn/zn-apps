<template>
  <div class="token-table-wrap">
    <table class="token-table">
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Hex</th>
          <th scope="col">Muestra</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.key">
          <td><code>{{ row.cssVar }}</code></td>
          <td class="token-table__hex">{{ row.value }}</td>
          <td>
            <span
              class="token-table__swatch"
              :style="{ backgroundColor: row.value, color: row.text }"
            >Aa</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { contrastRatio } from '@zn-apps/ui-core'
import { SCHEME_ROLES, cssVarFor } from '../data/color-scheme-tokens.js'

const props = defineProps({
  scheme: { type: Object, required: true }
})

const rows = computed(() =>
  SCHEME_ROLES.filter(([key]) => props.scheme[key]).map(([key, label]) => {
    const value = props.scheme[key]
    return {
      key,
      label,
      cssVar: cssVarFor([key, label]),
      value,
      text: readableText(value)
    }
  })
)

function readableText(hex) {
  return contrastRatio('#000000', hex) >= contrastRatio('#FFFFFF', hex) ? '#000000' : '#FFFFFF'
}
</script>

<style scoped>
.token-table-wrap {
  max-height: 380px;
  overflow: auto;
  border-radius: 8px;
}

.token-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
}

.token-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 6px 8px;
  text-align: left;
  font-weight: 500;
  color: var(--md-on-surface-variant);
  background: var(--md-surface-container-high, var(--md-surface));
}

.token-table td {
  padding: 4px 8px;
  border-top: 1px solid var(--md-outline-variant);
  vertical-align: middle;
}

.token-table code {
  font-size: 0.75rem;
  white-space: nowrap;
}

.token-table__hex {
  font-family: monospace;
  color: var(--md-on-surface-variant);
  white-space: nowrap;
}

.token-table__swatch {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 24px;
  border: 1px solid var(--md-outline-variant);
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 500;
}
</style>
