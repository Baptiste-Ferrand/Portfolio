<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/composables/usePageTitle'

usePageTitle('Page introuvable')
</script>

<template>
  <div class="wrap page">
    <h1 class="display title-1 max-w-[11em]">Cette page n'est pas à quai.</h1>
    <p class="lead my-7 max-w-[34em]">
      L'adresse a peut-être changé avec la nouvelle version du site. Repartez de l'accueil ou des projets.
    </p>
    <div class="actions">
      <Button as-child><RouterLink to="/">Aller à l'accueil</RouterLink></Button>
      <Button variant="outline" as-child><RouterLink to="/projets">Voir les projets</RouterLink></Button>
    </div>
  </div>
</template>
