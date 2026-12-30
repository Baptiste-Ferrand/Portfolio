<script setup lang="ts">
import type { Stage } from '@/types/stage'
import { RouterLink } from 'vue-router'
import { stages } from '@/data/experience.data'

defineProps<{
  currentId: string
  /** Étapes à mettre en avant ; les autres s'effacent. */
  isHighlighted: (stage: Stage) => boolean
}>()

const FIRST_YEAR = Math.min(...stages.map(({ from }) => from))
const LAST_YEAR = Math.max(...stages.map(({ to }) => to))
const TIERS = 3
const years = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i)

/** Même plan de chargement que la pile de l'accueil : une colonne par année, le niveau 0 en bas. */
const placement = (stage: Stage) => ({
  gridColumn: `${stage.from - FIRST_YEAR + 1} / ${stage.to - FIRST_YEAR + 1}`,
  gridRow: TIERS - stage.tier,
})

/** Sur mobile le plan devient une liste : la plus récente en tête. */
const latestFirst = [...stages].sort((a, b) => b.to - a.to || b.from - a.from)
</script>

<template>
  <div>
    <ol class="plan" :style="{ '--years': years.length - 1 }">
      <li v-for="stage in latestFirst" :key="stage.id" class="plan__slot" :style="placement(stage)">
        <RouterLink
          :to="{ name: 'experience', params: { etape: stage.id } }"
          replace
          class="container-face corrugated"
          :class="[`paint-${stage.domain}`, { 'container-face--dimmed': !isHighlighted(stage) }]"
          :aria-current="stage.id === currentId ? 'true' : undefined"
        >
          <span>{{ stage.label }}</span>
          <span class="container-face__period">{{ stage.period }}</span>
        </RouterLink>
      </li>
    </ol>
    <div class="quay" />
    <div class="years" aria-hidden="true">
      <span v-for="year in years" :key="year">{{ year }}</span>
    </div>
  </div>
</template>

<style scoped>
.plan {
  display: grid;
  grid-template-columns: repeat(var(--years), minmax(0, 1fr));
  grid-template-rows: repeat(3, 92px);
  gap: 3px;
  padding-top: 12px;
}

.plan__slot {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.container-face {
  display: flex;
  align-items: center;
  padding: 0 16px;
  box-shadow: inset 0 0 0 3px rgb(4 20 32 / 0.28);
  font-size: 1.12rem;
  font-stretch: 122%;
  font-weight: 800;
  line-height: 1.08;
  transition:
    transform 0.3s,
    opacity 0.3s,
    box-shadow 0.2s;
}

.container-face:hover {
  z-index: 3;
  transform: translateY(-4px);
}

.container-face[aria-current] {
  z-index: 4;
  box-shadow:
    inset 0 0 0 3px rgb(4 20 32 / 0.28),
    0 0 0 5px var(--primary);
}

.container-face--dimmed {
  opacity: 0.22;
}

.container-face__period {
  display: none;
}

.quay {
  height: 12px;
  margin-inline: -56px;
  border-bottom: 5px solid var(--primary);
  background: var(--foreground);
}

.years {
  display: flex;
  justify-content: space-between;
  margin-inline: -24px;
  padding-top: 12px;
  color: var(--muted-foreground);
  font-stretch: 115%;
  font-weight: 700;
}

.years span {
  width: 48px;
  text-align: center;
}

@media (max-width: 1080px) {
  .container-face {
    padding: 0 10px;
    font-size: 0.88rem;
    font-stretch: 100%;
  }
}

@media (max-width: 820px) {
  .plan {
    display: flex;
    flex-direction: column;
  }

  .container-face {
    justify-content: space-between;
    gap: 12px;
    min-height: 62px;
    font-size: 0.95rem;
    font-stretch: 122%;
  }

  .container-face__period {
    display: block;
    font-size: 0.86rem;
    font-stretch: 90%;
    font-weight: 600;
    white-space: nowrap;
  }

  .years {
    display: none;
  }

  .quay {
    margin-inline: -20px;
  }
}
</style>
