<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ContainerBox from '@/components/ContainerBox.vue'
import ContentBlocks from '@/components/ContentBlocks.vue'
import GitopsDemo from '@/components/server/GitopsDemo.vue'
import ServerLayers from '@/components/server/ServerLayers.vue'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/composables/usePageTitle'
import { projects } from '@/data/projects.data'
import { raspberryServer } from '@/data/raspberry-server.data'

const project = projects.find(({ id }) => id === 'raspberry-server')!

usePageTitle(project.title)
</script>

<template>
  <div class="wrap page case-study">
    <h1>
      <ContainerBox :paint="project.paint" large>
        <span class="display case-study__name">{{ project.title }}</span>
      </ContainerBox>
    </h1>

    <div class="case-study__intro">
      <p class="lead max-w-[34em]">{{ project.description }}</p>
      <div class="actions">
        <Button v-for="{ repository } in raspberryServer.managers" :key="repository.url" variant="outline" as-child>
          <a :href="repository.url" target="_blank" rel="noopener">Voir {{ repository.name }}</a>
        </Button>
      </div>
    </div>

    <section class="architecture">
      <h2 class="display title-2">Deux dépôts Git décrivent tout le serveur</h2>
      <ServerLayers />
    </section>

    <section class="demo" aria-label="Démonstration du GitOps">
      <GitopsDemo />
    </section>

    <div class="pt-3">
      <section v-for="section in raspberryServer.sections" :key="section.id" class="split">
        <h2 class="display case-study__heading">{{ section.title }}</h2>
        <div class="grid gap-4">
          <ContentBlocks :blocks="section.blocks" />
          <Button v-if="section.id === 'ansible'" variant="outline" class="justify-self-start" as-child>
            <RouterLink to="/concepts/idempotence">Manipuler l'idempotence</RouterLink>
          </Button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.case-study {
  padding-top: 104px;
}

.case-study__name {
  font-size: clamp(1.7rem, 6.4vw, 6rem);
  text-align: center;
}

.case-study__intro {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  margin: 104px 0 88px;
}

.case-study__heading {
  font-size: 1.9rem;
}

.architecture {
  display: grid;
  gap: 48px;
  margin-bottom: 88px;
}

.split:first-child {
  border-top: 0;
}

@media (max-width: 820px) {
  .architecture {
    gap: 32px;
    margin-bottom: 56px;
  }
}
</style>
