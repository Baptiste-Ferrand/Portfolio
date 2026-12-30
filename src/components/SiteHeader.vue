<script setup lang="ts">
import { ref, watch } from 'vue'
import { onKeyStroke } from '@vueuse/core'
import { RouterLink, useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { profile } from '@/data/profile.data'

const pages = [
  { label: 'Projets', to: '/projets' },
  { label: 'Parcours', to: '/parcours' },
  { label: 'Concepts', to: '/concepts' },
]

const route = useRoute()
const isMenuOpen = ref(false)

const isCurrent = (to: string) => route.path === to || route.path.startsWith(`${to}/`)

watch(() => route.fullPath, () => (isMenuOpen.value = false))
onKeyStroke('Escape', () => (isMenuOpen.value = false))
</script>

<template>
  <header class="site-header">
    <div class="wrap site-header__bar">
      <RouterLink to="/" class="site-header__brand display">{{ profile.name }}</RouterLink>

      <nav id="menu" class="menu" :class="{ 'menu--open': isMenuOpen }" aria-label="Navigation principale">
        <RouterLink
          v-for="page in pages"
          :key="page.to"
          :to="page.to"
          class="menu__link"
          :aria-current="isCurrent(page.to) ? 'page' : undefined"
          @click="isMenuOpen = false"
        >
          {{ page.label }}
        </RouterLink>
        <RouterLink
          :to="{ hash: '#contact' }"
          class="menu__link"
          :aria-current="undefined"
          @click="isMenuOpen = false"
        >
          Contact
        </RouterLink>
      </nav>

      <div class="flex items-center gap-1.5">
        <ThemeToggle />
        <Button
          variant="outline"
          class="menu-button"
          :aria-expanded="isMenuOpen"
          aria-controls="menu"
          @click="isMenuOpen = !isMenuOpen"
        >
          {{ isMenuOpen ? 'Fermer' : 'Menu' }}
        </Button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--background);
  transition: background-color 0.6s;
}

.site-header__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-height);
}

.site-header__brand {
  font-size: 1.12rem;
}

.menu {
  display: flex;
  align-items: center;
  gap: 34px;
  margin: 0 26px 0 auto;
}

.menu__link {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 44px;
  font-weight: 600;
}

.menu__link::after {
  content: '';
  position: absolute;
  inset: auto 0 4px;
  height: 4px;
  background: var(--primary);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.25s;
}

.menu__link:hover::after,
.menu__link[aria-current]::after {
  transform: scaleX(1);
}

.menu-button {
  display: none;
}

@media (max-width: 820px) {
  .menu-button {
    display: inline-flex;
  }

  .menu {
    display: none;
  }

  .menu--open {
    position: absolute;
    inset: var(--header-height) 0 auto;
    display: grid;
    gap: 0;
    margin: 0;
    padding: 8px 20px 24px;
    border-bottom: 6px solid var(--foreground);
    background: var(--background);
  }

  .menu--open .menu__link {
    justify-self: start;
    min-height: 58px;
    font-size: 1.6rem;
    font-stretch: 125%;
    font-weight: 800;
  }
}
</style>
