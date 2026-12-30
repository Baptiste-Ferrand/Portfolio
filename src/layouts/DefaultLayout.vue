<script setup lang="ts">
import { RouterView } from 'vue-router'
import PageDoors from '@/components/PageDoors.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import SiteHeader from '@/components/SiteHeader.vue'

function skipToContent() {
  document.querySelector<HTMLElement>('#contenu')?.focus()
}
</script>

<template>
  <a
    href="#contenu"
    class="sr-only font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-5 focus:py-3 focus:text-primary-foreground"
    @click.prevent="skipToContent"
  >
    Aller au contenu
  </a>
  <SiteHeader />
  <main id="contenu" tabindex="-1" class="min-h-svh">
    <RouterView />
  </main>
  <SiteFooter />
  <PageDoors />
</template>
