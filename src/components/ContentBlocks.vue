<script setup lang="ts">
import type { ContentBlock } from '@/types/content'

defineProps<{ blocks: ContentBlock[] }>()
</script>

<template>
  <div class="prose-column">
    <template v-for="(block, index) in blocks" :key="index">
      <p v-if="typeof block === 'string'">{{ block }}</p>
      <ul v-else class="crates">
        <li v-for="(item, itemIndex) in block" :key="itemIndex">
          <template v-if="typeof item === 'string'">{{ item }}</template>
          <template v-else><strong>{{ item.term }}&nbsp;:</strong> {{ item.text }}</template>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.crates {
  display: grid;
  gap: 16px;
}

.crates li {
  position: relative;
  max-width: 68ch;
  padding-left: 26px;
  text-wrap: pretty;
}

/* Une petite caisse jaune en guise de puce */
.crates li::before {
  content: '';
  position: absolute;
  top: 0.52em;
  left: 0;
  width: 13px;
  height: 8px;
  background: var(--primary);
  box-shadow: inset 0 0 0 1px rgb(4 20 32 / 0.35);
}
</style>
