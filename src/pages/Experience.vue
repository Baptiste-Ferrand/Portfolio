<script setup lang="ts">
import type { Stage } from '@/types/stage'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useRoute } from 'vue-router'
import LoadingPlan from '@/components/experience/LoadingPlan.vue'
import SkillChip from '@/components/experience/SkillChip.vue'
import SkillIndex from '@/components/experience/SkillIndex.vue'
import StageSheet from '@/components/experience/StageSheet.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { scrollBehavior } from '@/composables/useReducedMotion'
import { stages, tracks } from '@/data/experience.data'
import { stagesUsing } from '@/lib/stages'

type Track = keyof typeof tracks

const DEFAULT_STAGE = 'ascorel'
const HEADER_CLEARANCE = 70

const route = useRoute()
const isCompact = useMediaQuery('(max-width: 820px)')
const plan = useTemplateRef('plan')
const sheet = useTemplateRef('sheet')

const stage = computed(
  () =>
    stages.find(({ id }) => id === route.params.etape) ?? stages.find(({ id }) => id === DEFAULT_STAGE)!,
)

// Une compétence ou un parcours met une partie du plan en avant, jamais les deux à la fois.
const skill = ref<string | null>(null)
const track = ref<Track | null>(null)

const isHighlighted = (candidate: Stage) => {
  if (skill.value) return candidate.skills.includes(skill.value)
  if (track.value) return (candidate.domain === 'ecole') === (track.value === 'ecole')
  return true
}

const planCaption = computed(() => {
  if (skill.value) {
    const labels = stagesUsing(skill.value).map(({ label }) => label)
    return `${skill.value}\u00a0: ${labels.join(', ')}.`
  }
  return track.value ? tracks[track.value].joke : ''
})

function toggleTrack(value: Track) {
  track.value = track.value === value ? null : value
  skill.value = null
}

const scrollTo = (element: HTMLElement | null) =>
  element?.scrollIntoView({ block: 'start', behavior: scrollBehavior() })

watch(skill, (value) => {
  if (!value) return
  track.value = null
  if (plan.value && plan.value.getBoundingClientRect().top < HEADER_CLEARANCE) scrollTo(plan.value)
})

// Sur mobile, la fiche est sous la liste des conteneurs : on y descend.
watch(stage, async () => {
  if (!isCompact.value || route.name !== 'experience') return
  await nextTick()
  scrollTo(sheet.value)
})

usePageTitle(() => (route.params.etape ? stage.value.label : 'Parcours'))
</script>

<template>
  <div class="wrap page">
    <h1 class="display title-1">Mon parcours</h1>
    <div class="actions mt-[26px] mb-9 gap-2.5">
      <SkillChip
        v-for="(item, id) in tracks"
        :key="id"
        :pressed="track === id"
        @click="toggleTrack(id)"
      >
        {{ item.label }}
      </SkillChip>
      <p class="min-[821px]:ml-2.5" aria-live="polite">{{ planCaption }}</p>
    </div>

    <div ref="plan" class="anchor">
      <LoadingPlan :current-id="stage.id" :is-highlighted="isHighlighted" />
    </div>

    <div class="columns">
      <div ref="sheet" class="anchor">
        <StageSheet v-model:skill="skill" :stage="stage" />
      </div>
      <SkillIndex v-model:skill="skill" />
    </div>
  </div>
</template>

<style scoped>
.anchor {
  scroll-margin-top: 100px;
}

.columns {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: 80px;
  align-items: start;
  margin-top: 72px;
}

@media (max-width: 1080px) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
    gap: 48px;
  }
}

@media (max-width: 820px) {
  .columns {
    margin-top: 48px;
  }
}
</style>
