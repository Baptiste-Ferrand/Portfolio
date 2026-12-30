<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ConceptIcon from '@/components/concepts/ConceptIcon.vue'
import { concepts } from '@/data/information.data'
</script>

<template>
  <section class="wrap pt-10 pb-[76px] min-[821px]:pb-[120px]">
    <h2 class="display title-2 mb-11">Trois concepts que j'utilise, à manipuler</h2>
    <RouterLink
      v-for="concept in concepts"
      :key="concept.id"
      :to="{ name: 'concepts', params: { concept: concept.id } }"
      class="teaser"
    >
      <ConceptIcon :concept="concept.id" class="teaser__icon" />
      <h3 class="display title-2 teaser__title">{{ concept.title }}</h3>
      <p class="teaser__text">{{ concept.teaser }}</p>
    </RouterLink>
  </section>
</template>

<style scoped>
.teaser {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr) minmax(0, 1fr);
  gap: 40px;
  align-items: center;
  padding: 30px 0;
  border-top: 2px solid var(--border);
}

.teaser__icon {
  width: 104px;
  height: 104px;
}

.teaser:hover .teaser__title {
  text-decoration: underline 6px var(--primary);
  text-underline-offset: 0.14em;
}

@media (max-width: 820px) {
  .teaser {
    grid-template-columns: 64px minmax(0, 1fr);
    gap: 8px 20px;
  }

  .teaser__icon {
    width: 60px;
    height: 60px;
  }

  .teaser__text {
    grid-column: 2;
  }
}
</style>
