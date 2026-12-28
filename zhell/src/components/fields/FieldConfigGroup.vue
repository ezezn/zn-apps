<template>
  <div class="field-config-group">
    <h4 class="field-config-group__title">{{ title }}</h4>
    <div class="field-config-group__content">
      <slot />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, default: '' }
})
</script>

<style scoped>
.field-config-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.field-config-group__title {
  margin: 0;
  color: var(--md-on-surface-variant);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.field-config-group__content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  align-items: end;
}

.field-config-group__content :deep(.zn-switch-wrapper) {
  align-self: center;
  min-height: 40px;
}
</style>
