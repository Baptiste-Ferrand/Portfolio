<script setup lang="ts">
import { RouterLink } from 'vue-router'
import dayMobile from '@/assets/wdawt-day-mobile.webp'
import day from '@/assets/wdawt-day.webp'
import progress from '@/assets/wdawt-progress.webp'
import stockMobile from '@/assets/wdawt-stock-mobile.webp'
import ContainerBox from '@/components/ContainerBox.vue'
import ContentBlocks from '@/components/ContentBlocks.vue'
import { Button } from '@/components/ui/button'
import AppScreens from '@/components/wdawt/AppScreens.vue'
import HexagonLayers from '@/components/wdawt/HexagonLayers.vue'
import PipelineChecks from '@/components/wdawt/PipelineChecks.vue'
import ReleaseDemo from '@/components/wdawt/ReleaseDemo.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { projects } from '@/data/projects.data'
import { wdawt } from '@/data/wdawt.data'

const project = projects.find(({ id }) => id === 'wdawt')!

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
        <Button v-for="repository in wdawt.repositories" :key="repository.url" variant="outline" as-child>
          <a :href="repository.url" target="_blank" rel="noopener">Voir {{ repository.name }}</a>
        </Button>
      </div>
    </div>

    <AppScreens
      :desktop="{ src: day, alt: 'La page d’accueil : les repas, la séance et les compléments de la journée, avec le total des calories.', width: 1280, height: 916 }"
      :mobile="{ src: dayMobile, alt: 'La même page sur un téléphone, en thème sombre.', width: 390, height: 844 }"
      caption="La journée d'un membre, avec les données de démonstration du projet."
    />

    <section class="split features-section">
      <h2 class="display case-study__heading">Ce que fait l'application</h2>
      <dl class="features">
        <div v-for="feature in wdawt.features" :key="feature.name">
          <dt>{{ feature.name }}</dt>
          <dd class="text-muted-foreground">{{ feature.text }}</dd>
        </div>
      </dl>
    </section>

    <AppScreens
      reversed
      :desktop="{ src: progress, alt: 'La page de progression : quatre graphiques sur les charges, la force et le volume par muscle.', width: 1280, height: 800 }"
      :mobile="{ src: stockMobile, alt: 'Le stock d’un complément sur un téléphone : 10 gouttes restantes, rupture prévue dans 5 jours.', width: 390, height: 844 }"
      caption="Les graphiques de progression, et le stock d'un complément sur téléphone."
    />

    <section class="block-section">
      <h2 class="display title-2">Le métier ne connaît pas la technique</h2>
      <p class="max-w-[68ch] text-pretty">
        Le backend suit une architecture hexagonale. Toutes les dépendances vont vers le domaine, qui n'utilise que la
        bibliothèque standard de Python.
      </p>
      <HexagonLayers />
      <ContentBlocks :blocks="wdawt.hexagon.blocks" />
      <Button variant="outline" class="justify-self-start" as-child>
        <RouterLink to="/concepts/architecture-hexagonale">Manipuler l'architecture hexagonale</RouterLink>
      </Button>
    </section>

    <section class="split">
      <h2 class="display case-study__heading">Un frontend React relié à l'API</h2>
      <ContentBlocks :blocks="wdawt.frontend" />
    </section>

    <section class="split">
      <h2 class="display case-study__heading">Des règles vérifiées à chaque changement</h2>
      <ContentBlocks :blocks="wdawt.practices" />
    </section>

    <section class="block-section checks-section">
      <h2 class="display title-2">Ce que la CI contrôle</h2>
      <PipelineChecks />
    </section>

    <section class="demo" aria-label="Démonstration du calcul de version">
      <ReleaseDemo />
    </section>

    <section class="split delivery">
      <h2 class="display case-study__heading">De la fusion au serveur</h2>
      <div class="grid gap-4">
        <ContentBlocks :blocks="wdawt.delivery" />
        <Button variant="outline" class="justify-self-start" as-child>
          <RouterLink to="/projets/serveur-raspberry-pi">Découvrir le serveur</RouterLink>
        </Button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.case-study {
  padding-top: 104px;
}

.case-study__name {
  font-size: clamp(2.6rem, 10vw, 8.5rem);
}

.case-study__intro {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  margin: 104px 0 72px;
}

.case-study__heading {
  font-size: 1.9rem;
}

.features-section,
.delivery {
  border-top: 0;
}

.features-section {
  margin-top: 40px;
}

.features {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 30px 48px;
}

.features dt {
  font-stretch: 108%;
  font-weight: 750;
  line-height: 1.3;
}

.block-section {
  display: grid;
  gap: 32px;
  margin-block: 120px 88px;
}

.checks-section {
  margin-top: 24px;
}

@media (max-width: 820px) {
  .features {
    grid-template-columns: minmax(0, 1fr);
  }

  .block-section {
    gap: 24px;
    margin-block: 64px 48px;
  }

  .checks-section {
    margin-top: 12px;
  }
}
</style>
