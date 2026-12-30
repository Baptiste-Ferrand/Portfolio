<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import DeliveryChain from '@/components/DeliveryChain.vue'
import ConceptTeasers from '@/components/home/ConceptTeasers.vue'
import HarborHero from '@/components/home/HarborHero.vue'
import ProfileSection from '@/components/home/ProfileSection.vue'
import StageBar from '@/components/home/StageBar.vue'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/composables/usePageTitle'

const selectedStageId = ref<string | null>(null)

usePageTitle()
</script>

<template>
  <HarborHero v-model="selectedStageId" />
  <StageBar v-model="selectedStageId" />
  <ProfileSection />

  <section class="wrap pt-10 pb-[76px] min-[821px]:pb-[120px]">
    <h2 class="display title-2 max-w-[17em]">
      Un merge, et la <span class="whitespace-nowrap">pré-production</span> se met à jour toute seule
    </h2>
    <p class="lead mt-5 max-w-[38em]">
      C'est la chaîne que j'ai montée pour Track&amp;Train, mon projet de fin d'études, déployé sur mon propre
      serveur à la maison. Essayez-la.
    </p>
    <DeliveryChain>
      <Button variant="outline" as-child>
        <RouterLink to="/projets/track-and-train">Lire l'étude de cas</RouterLink>
      </Button>
    </DeliveryChain>
  </section>

  <ConceptTeasers />
</template>
