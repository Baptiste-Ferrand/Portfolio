<script setup lang="ts">
import { RouterLink } from 'vue-router'
import logo from '@/assets/Track&Train-logo.png'
import ContainerBox from '@/components/ContainerBox.vue'
import DeliveryChain from '@/components/DeliveryChain.vue'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/composables/usePageTitle'
import { projects } from '@/data/projects.data'
import { trackAndTrain } from '@/data/track&train.data'

const project = projects.find(({ id }) => id === 'track-and-train')!
const { description, features, stack, hexagonal, deployment } = trackAndTrain

usePageTitle(project.title)
</script>

<template>
  <div class="wrap page case-study">
    <h1>
      <ContainerBox paint="projet" large>
        <img :src="logo" :alt="project.title" width="2000" height="360" />
      </ContainerBox>
    </h1>

    <div class="case-study__intro">
      <p class="lead max-w-[34em]">{{ project.description }}</p>
      <div class="actions">
        <Button as-child>
          <a :href="project.website" target="_blank" rel="noopener">Ouvrir le site</a>
        </Button>
        <Button variant="outline" as-child>
          <a :href="project.repository" target="_blank" rel="noopener">Voir le code</a>
        </Button>
      </div>
    </div>

    <section class="split">
      <h2 class="display case-study__heading">{{ description.title }}</h2>
      <div class="prose-column">
        <p v-for="paragraph in description.body" :key="paragraph">{{ paragraph }}</p>
      </div>
    </section>

    <section class="split">
      <h2 class="display case-study__heading">{{ features.title }}</h2>
      <dl class="features">
        <div v-for="feature in features.items" :key="feature.name">
          <dt>{{ feature.name }}</dt>
          <dd class="text-muted-foreground">{{ feature.text }}</dd>
        </div>
      </dl>
    </section>

    <section class="split">
      <h2 class="display case-study__heading">{{ stack.title }}</h2>
      <div class="prose-column">
        <p v-for="paragraph in stack.body" :key="paragraph">{{ paragraph }}</p>
      </div>
    </section>

    <section class="split">
      <h2 class="display case-study__heading">{{ hexagonal.title }}</h2>
      <div class="prose-column">
        <p v-for="paragraph in hexagonal.body" :key="paragraph">{{ paragraph }}</p>
        <Button variant="outline" class="justify-self-start" as-child>
          <RouterLink to="/concepts/architecture-hexagonale">Manipuler le concept</RouterLink>
        </Button>
      </div>
    </section>

    <section>
      <div class="split">
        <h2 class="display case-study__heading">{{ deployment.title }}</h2>
        <div class="prose-column">
          <p v-for="paragraph in deployment.body" :key="paragraph">{{ paragraph }}</p>
        </div>
      </div>
      <DeliveryChain />
    </section>
  </div>
</template>

<style scoped>
.case-study {
  padding-top: 104px;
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

@media (max-width: 820px) {
  .features {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
