<script setup lang="ts">
import type { Component } from 'vue'
import type { ConceptId } from '@/types/information'
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ContentBlocks from '@/components/ContentBlocks.vue'
import HexagonDemo from '@/components/concepts/HexagonDemo.vue'
import IdempotenceDemo from '@/components/concepts/IdempotenceDemo.vue'
import WatchtowerDemo from '@/components/concepts/WatchtowerDemo.vue'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/composables/usePageTitle'
import { concepts } from '@/data/information.data'

const demos: Record<ConceptId, Component> = {
  'architecture-hexagonale': HexagonDemo,
  watchtower: WatchtowerDemo,
  idempotence: IdempotenceDemo,
}

/** Section d'ouverture, composée en plus grand. */
const INTRO_TITLE = 'En bref'

const route = useRoute()
const concept = computed(() => concepts.find(({ id }) => id === route.params.concept) ?? concepts[0]!)

usePageTitle(() => (route.params.concept ? concept.value.title : 'Concepts'))
</script>

<template>
  <div class="wrap page">
    <h1 class="display title-1">Les concepts techniques</h1>
    <nav class="tabs" aria-label="Concepts">
      <RouterLink
        v-for="item in concepts"
        :key="item.id"
        :to="{ name: 'concepts', params: { concept: item.id } }"
        replace
        class="tab"
        :aria-current="item.id === concept.id ? 'page' : undefined"
      >
        {{ item.title }}
      </RouterLink>
    </nav>

    <section class="demo" aria-label="Démonstration">
      <KeepAlive><component :is="demos[concept.id]" /></KeepAlive>
    </section>

    <article class="article">
      <section v-for="section in concept.sections" :key="section.title" class="split">
        <h2 class="display article__heading">{{ section.title }}</h2>
        <ContentBlocks :blocks="section.blocks" :class="{ lead: section.title === INTRO_TITLE }" />
      </section>
      <section class="split">
        <h2 class="display article__heading">Sources</h2>
        <div class="actions">
          <Button v-for="source in concept.sources" :key="source.url" variant="outline" as-child>
            <a :href="source.url" target="_blank" rel="noopener">{{ source.label }}</a>
          </Button>
        </div>
      </section>
    </article>
  </div>
</template>

<style scoped>
.tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 3px;
  margin-top: 44px;
}

.tab {
  display: flex;
  align-items: center;
  min-height: 76px;
  padding: 0 24px;
  background: var(--muted);
  font-size: 1.12rem;
  font-stretch: 120%;
  font-weight: 800;
  line-height: 1.15;
}

.tab[aria-current] {
  background: var(--foreground);
  box-shadow: inset 0 -7px 0 var(--primary);
  color: var(--background);
}

.demo {
  padding: 48px 52px 44px;
  background: var(--card);
  transition: background-color 0.6s;
}

.article {
  padding-top: 12px;
}

.article .split {
  padding-block: 52px;
}

.article .split:first-child {
  border-top: 0;
}

.article__heading {
  font-size: 1.55rem;
  line-height: 1.2;
}

@media (max-width: 1080px) {
  .demo {
    padding: 36px 28px;
  }
}

@media (max-width: 820px) {
  .tabs {
    grid-template-columns: minmax(0, 1fr);
  }

  .tab {
    min-height: 56px;
    padding: 0 18px;
  }

  .demo {
    margin-inline: -20px;
    padding: 28px 18px;
  }

  .article .split {
    padding-block: 34px;
  }
}
</style>
