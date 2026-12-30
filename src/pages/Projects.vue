<script setup lang="ts">
import type { Project } from '@/types/project'
import type { StageDomain } from '@/types/stage'
import { RouterLink } from 'vue-router'
import trackAndTrainLogo from '@/assets/Track&Train-logo.png'
import ContainerBox from '@/components/ContainerBox.vue'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/composables/usePageTitle'
import { projects } from '@/data/projects.data'

const paints: Record<Project['id'], StageDomain> = {
  'track-and-train': 'projet',
  portfolio: 'service',
  wdwt: 'projet',
}

usePageTitle('Projets')
</script>

<template>
  <div class="wrap page">
    <h1 class="display title-1 mb-10">Mes projets</h1>
    <article v-for="project in projects" :key="project.id" class="project">
      <ContainerBox :paint="paints[project.id]" :wireframe="project.status === 'building'" aria-hidden="true">
        <img v-if="project.id === 'track-and-train'" :src="trackAndTrainLogo" alt="" width="2000" height="360" />
        <span v-else class="display" :class="{ 'bg-background px-[18px] py-1': project.status === 'building' }">
          {{ project.title }}
        </span>
      </ContainerBox>
      <div class="project__text">
        <p v-if="project.status === 'building'" class="project__status">En cours de développement</p>
        <h2 class="display title-2">{{ project.title }}</h2>
        <p class="max-w-[68ch] text-pretty">{{ project.description }}</p>
        <div class="actions">
          <Button v-if="project.caseStudy" as-child>
            <RouterLink :to="project.caseStudy">Lire l'étude de cas</RouterLink>
          </Button>
          <Button v-if="project.website" variant="outline" as-child>
            <a :href="project.website" target="_blank" rel="noopener">Ouvrir le site</a>
          </Button>
          <Button v-if="!project.caseStudy" variant="outline" as-child>
            <a :href="project.repository" target="_blank" rel="noopener">Voir le code</a>
          </Button>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.project {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 72px;
  align-items: center;
  padding: 56px 0;
}

.project__text {
  display: grid;
  gap: 18px;
}

.project__status {
  justify-self: start;
  padding: 3px 10px;
  border-radius: 2px;
  background: var(--primary);
  color: var(--primary-foreground);
  font-size: 0.92rem;
  font-weight: 700;
}

@media (max-width: 1080px) {
  .project {
    gap: 48px;
  }
}

@media (max-width: 820px) {
  .project {
    grid-template-columns: minmax(0, 1fr);
    gap: 36px;
    padding: 36px 0;
  }
}
</style>
