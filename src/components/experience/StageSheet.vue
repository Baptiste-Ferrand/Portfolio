<script setup lang="ts">
import type { Stage, StageDomain } from '@/types/stage'
import { RouterLink } from 'vue-router'
import ContentBlocks from '@/components/ContentBlocks.vue'
import SkillChip from '@/components/experience/SkillChip.vue'
import { Button } from '@/components/ui/button'
import { stageAfter } from '@/lib/stages'

defineProps<{ stage: Stage }>()

const selectedSkill = defineModel<string | null>('skill', { required: true })

const organisationLabels: Record<StageDomain, string> = {
  ecole: 'Établissement',
  entreprise: 'Entreprise',
  service: 'Entreprise',
  projet: 'Cadre',
}

const linkTo = (stage: Stage) => ({ name: 'experience', params: { etape: stage.id } })
</script>

<template>
  <article class="sheet">
    <h2 class="display title-2">{{ stage.title }}</h2>
    <p class="lead">{{ stage.role }}</p>
    <dl class="sheet__facts">
      <div>
        <dt>Période</dt>
        <dd>{{ stage.period }}</dd>
      </div>
      <div>
        <dt>Lieu</dt>
        <dd>{{ stage.place }}</dd>
      </div>
      <div>
        <dt>{{ organisationLabels[stage.domain] }}</dt>
        <dd>{{ stage.organisation }}</dd>
      </div>
    </dl>
    <p class="max-w-[62ch] font-[650]">{{ stage.summary }}</p>
    <ContentBlocks :blocks="stage.details" />
    <div class="grid gap-2.5">
      <h3 class="display title-3">Savoir-faire et savoir-être</h3>
      <div class="flex flex-wrap gap-2">
        <SkillChip
          v-for="skill in stage.skills"
          :key="skill"
          :pressed="skill === selectedSkill"
          @click="selectedSkill = skill === selectedSkill ? null : skill"
        >
          {{ skill }}
        </SkillChip>
      </div>
    </div>
    <div class="actions">
      <Button variant="outline" as-child>
        <RouterLink :to="linkTo(stageAfter(stage.id, -1))" replace>Étape précédente</RouterLink>
      </Button>
      <Button variant="outline" as-child>
        <RouterLink :to="linkTo(stageAfter(stage.id, 1))" replace>Étape suivante</RouterLink>
      </Button>
    </div>
  </article>
</template>

<style scoped>
.sheet {
  display: grid;
  gap: 22px;
}

.sheet__facts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 40px;
}

.sheet__facts dt {
  color: var(--muted-foreground);
  font-size: 0.92rem;
}

.sheet__facts dd {
  font-weight: 700;
}
</style>
