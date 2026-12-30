import { computed, watch } from 'vue'
import { useColorMode } from '@vueuse/core'

// index.html relit cette même clé avant le premier affichage, pour éviter un flash de jour.
const mode = useColorMode({
  storageKey: 'portfolio-theme',
  initialValue: 'light',
  disableTransition: false,
})

const isNight = computed(() => mode.value === 'dark')

watch(
  isNight,
  (night) => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', night ? '#0b2233' : '#dde8e9')
  },
  { immediate: true },
)

export function useTheme() {
  return {
    isNight,
    toggleNight: () => {
      mode.value = isNight.value ? 'light' : 'dark'
    },
  }
}
