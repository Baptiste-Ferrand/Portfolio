<script setup lang="ts">
import type { ConceptId } from '@/types/information'

defineProps<{ concept: ConceptId }>()
</script>

<template>
  <svg viewBox="0 0 104 104" class="icon" :class="`icon--${concept}`" aria-hidden="true">
    <template v-if="concept === 'architecture-hexagonale'">
      <path d="M28 10h48l24 42-24 42H28L4 52z" fill="var(--paint-ecole)" />
      <circle cx="52" cy="52" r="22" fill="var(--primary)" />
    </template>
    <template v-else-if="concept === 'watchtower'">
      <path d="M52 30 104 12v36zM52 30 0 12v36z" fill="var(--primary)" />
      <path d="M40 40h24l7 60H33z" fill="var(--paint-entreprise)" />
      <path d="M37.7 60h28.6l2.3 18H35.4z" fill="var(--paint-service)" />
      <path d="M42 22h20v18H42zM38 22 52 8l14 14z" fill="#3a5563" />
    </template>
    <template v-else>
      <path d="M52 14a38 38 0 1 1-35 24" fill="none" stroke="var(--paint-projet)" stroke-width="13" />
      <path d="M6 46 14 18l22 20z" fill="var(--paint-projet)" />
      <path d="M38 43h28v18H38z" fill="var(--primary)" />
    </template>
  </svg>
</template>

<style scoped>
.icon {
  transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}

a:hover .icon {
  transform: rotate(60deg);
}

/* Un phare ne tourne pas : il grandit. */
a:hover .icon--watchtower {
  transform: scale(1.1);
}
</style>
