import { onScopeDispose } from 'vue'

/** Enchaîne des étapes dans le temps ; tout est annulé quand le composant disparaît. */
export function useTimeline() {
  const timers = new Set<number>()

  function after(delay: number, action: () => void) {
    const timer = window.setTimeout(() => {
      timers.delete(timer)
      action()
    }, delay)
    timers.add(timer)
  }

  onScopeDispose(() => timers.forEach((timer) => clearTimeout(timer)))

  return { after }
}
