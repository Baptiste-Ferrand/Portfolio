<script setup lang="ts">
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/composables/useTheme'

const { isNight, toggleNight } = useTheme()

const label = computed(() => (isNight.value ? 'Passer de jour' : 'Allumer le phare, passer de nuit'))
</script>

<template>
  <Button variant="ghost" size="icon" :aria-label="label" :title="label" @click="toggleNight">
    <svg
      viewBox="0 0 24 24"
      class="size-6"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M9.5 21 10.5 10h3l1 11M9 21h6M10 10V6.5l2-2 2 2V10M10.2 15h3.6" />
      <path :d="isNight ? 'M17 6l5-2M17 8.5l5 1.5M7 6 2 4M7 8.5 2 10' : 'M17 7h1M6 7h1'" />
    </svg>
  </Button>
</template>
