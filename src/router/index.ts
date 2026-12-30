import type { RouteLocationNormalized } from 'vue-router'
import type { Door } from '@/composables/usePageDoors'
import { nextTick } from 'vue'
import {
  NavigationFailureType,
  START_LOCATION,
  createRouter,
  createWebHistory,
  isNavigationFailure,
} from 'vue-router'
import { usePageDoors } from '@/composables/usePageDoors'
import { scrollBehavior, useReducedMotion } from '@/composables/useReducedMotion'
import DefaultLayout from '@/layouts/DefaultLayout.vue'

declare module 'vue-router' {
  interface RouteMeta {
    door: Door
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: DefaultLayout,
      meta: { door: { label: 'Baptiste Ferrand', paint: 'jaune' } },
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/pages/Home.vue'),
        },
        {
          path: 'projets',
          name: 'projects',
          component: () => import('@/pages/Projects.vue'),
          meta: { door: { label: 'Projets', paint: 'projet' } },
        },
        {
          path: 'projets/track-and-train',
          name: 'track-and-train',
          component: () => import('@/pages/projects/Track&Train.vue'),
          meta: { door: { label: 'Track&Train', paint: 'projet' } },
        },
        {
          path: 'projets/serveur-raspberry-pi',
          name: 'raspberry-server',
          component: () => import('@/pages/projects/RaspberryServer.vue'),
          meta: { door: { label: 'Raspberry Pi', paint: 'entreprise' } },
        },
        {
          path: 'projets/wdawt',
          name: 'wdawt',
          component: () => import('@/pages/projects/Wdawt.vue'),
          meta: { door: { label: 'WDAWT', paint: 'projet' } },
        },
        {
          path: 'parcours/:etape?',
          name: 'experience',
          component: () => import('@/pages/Experience.vue'),
          meta: { door: { label: 'Parcours', paint: 'entreprise' } },
        },
        {
          path: 'concepts/:concept?',
          name: 'concepts',
          component: () => import('@/pages/Concepts.vue'),
          meta: { door: { label: 'Concepts', paint: 'ecole' } },
        },
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/pages/NotFound.vue'),
        },
      ],
    },
    // Adresses de l'ancienne version du site
    { path: '/projects', redirect: '/projets' },
    { path: '/projects/track-and-train', redirect: '/projets/track-and-train' },
    { path: '/projects/wdwt', redirect: '/projets/wdawt' },
    { path: '/information', redirect: '/concepts' },
    { path: '/contact', redirect: { path: '/', hash: '#contact' } },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    const samePage = to.name === from.name
    const behavior = samePage ? scrollBehavior() : 'auto'
    if (to.hash) return { el: to.hash, behavior }
    // Changer d'étape ou de concept ne déplace pas la page.
    if (samePage && Object.values(to.params).some(Boolean)) return false
    return { top: 0, behavior }
  },
})

const doors = usePageDoors()
const reducedMotion = useReducedMotion()

const changesPage = (to: RouteLocationNormalized, from: RouteLocationNormalized) =>
  from !== START_LOCATION && to.name !== from.name

// Les portes se ferment pendant que la page se charge, et ne s'ouvrent qu'une fois les deux prêts.
router.beforeEach((to, from) => {
  if (changesPage(to, from) && !reducedMotion.value) doors.close(to.meta.door)
})

router.beforeResolve((to, from) => {
  if (changesPage(to, from) && !reducedMotion.value) return doors.closed()
})

router.afterEach(async (to, from, failure) => {
  // Navigation annulée : une autre a pris le relais, c'est elle qui ouvrira les portes.
  if (isNavigationFailure(failure, NavigationFailureType.cancelled)) return
  doors.open()
  if (failure || !changesPage(to, from) || to.hash) return
  await nextTick()
  document.querySelector<HTMLElement>('#contenu')?.focus({ preventScroll: true })
})

router.onError((_error, to, from) => {
  // Le site a pu être redéployé depuis l'ouverture de l'onglet : on recharge la page demandée.
  if (from !== START_LOCATION) window.location.assign(to.fullPath)
})

export default router
