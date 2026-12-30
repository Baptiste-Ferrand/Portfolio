<script setup lang="ts">
import type { StageDomain } from '@/types/stage'
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { domainLabels, stages } from '@/data/experience.data'
import { stageAfter } from '@/lib/stages'

const selectedId = defineModel<string | null>({ required: true })

const stage = computed(() => stages.find(({ id }) => id === selectedId.value))
const legend = Object.entries(domainLabels) as Array<[StageDomain, string]>

function move(offset: number) {
  if (selectedId.value) selectedId.value = stageAfter(selectedId.value, offset).id
}
</script>

<template>
  <section
    class="deep bar"
    :class="{ 'bar--sticky': stage }"
    aria-label="Mon parcours, conteneur par conteneur"
  >
    <div class="wrap bar__content">
      <template v-if="stage">
        <div aria-live="polite">
          <p class="display title-3">{{ stage.title }}</p>
          <p class="mt-1.5 text-muted-foreground">{{ stage.period }}, {{ stage.place }}</p>
        </div>
        <p>{{ stage.summary }}</p>
        <div class="actions">
          <Button as-child>
            <RouterLink :to="{ name: 'experience', params: { etape: stage.id } }">Ouvrir la fiche</RouterLink>
          </Button>
          <Button variant="ghost" size="icon" aria-label="Étape précédente" @click="move(-1)">
            <ChevronLeft class="size-6" :stroke-width="2.5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Étape suivante" @click="move(1)">
            <ChevronRight class="size-6" :stroke-width="2.5" />
          </Button>
        </div>
      </template>

      <template v-else>
        <p class="display title-3">Chaque conteneur est une étape de mon parcours</p>
        <div class="grid gap-3">
          <p class="text-muted-foreground">
            Sa longueur suit sa durée. Cliquez sur l'un d'eux, le portique va le chercher.
          </p>
          <ul class="legend">
            <li v-for="[domain, label] in legend" :key="domain">
              <span class="legend__swatch corrugated" :class="`paint-${domain}`" />{{ label }}
            </li>
          </ul>
        </div>
        <Button @click="selectedId = stages[0]!.id">Commencer en {{ stages[0]!.from }}</Button>
      </template>
    </div>
  </section>
</template>

<style scoped>
.bar--sticky {
  position: sticky;
  bottom: 0;
  z-index: 6;
}

.bar__content {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.6fr) auto;
  gap: 20px 44px;
  align-items: center;
  min-height: 148px;
  padding-block: 26px;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  font-size: 0.95rem;
}

.legend li {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.legend__swatch {
  flex: none;
  width: 26px;
  height: 13px;
  border-radius: 1px;
}

@media (max-width: 1080px) {
  .bar__content {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
  }
}

@media (max-width: 820px) {
  .bar--sticky {
    position: static;
  }

  .bar__content {
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    min-height: 270px;
  }
}
</style>
