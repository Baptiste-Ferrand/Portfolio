<script setup lang="ts">
defineProps<{ pressed: boolean }>()
</script>

<template>
  <button type="button" class="chip" :aria-pressed="pressed"><slot /></button>
</template>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 3px;
  background: var(--card);
  font-size: 0.95rem;
  font-weight: 600;
  transition: background-color 0.2s;
}

.chip:hover {
  background: var(--muted);
}

.chip[aria-pressed='true'] {
  background: var(--primary);
  color: var(--primary-foreground);
}
</style>
