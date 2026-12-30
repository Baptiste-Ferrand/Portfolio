import { useMediaQuery } from '@vueuse/core'

const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

export function useReducedMotion() {
  return reducedMotion
}

export function scrollBehavior(): ScrollBehavior {
  return reducedMotion.value ? 'auto' : 'smooth'
}
