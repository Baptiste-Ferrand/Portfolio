import type { MaybeRefOrGetter } from 'vue'
import { toValue, watchEffect } from 'vue'

const SITE = 'Baptiste Ferrand'

export function usePageTitle(title?: MaybeRefOrGetter<string>) {
  watchEffect(() => {
    const page = toValue(title)
    document.title = page ? `${page} – ${SITE}` : `${SITE} – Portfolio`
  })
}
