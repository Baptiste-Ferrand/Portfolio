<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import type { Place, Places } from '@/harbor/HarborScene'
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { useTheme } from '@/composables/useTheme'
import { stages } from '@/data/experience.data'
import { profile } from '@/data/profile.data'
import { projects } from '@/data/projects.data'
import { HarborScene } from '@/harbor/HarborScene'
import { PAINTS } from '@/harbor/palette'

/** Étape dont le conteneur est levé par le portique. */
const selectedId = defineModel<string | null>({ required: true })

const pins: Array<{ place: Place; label: string; to: RouteLocationRaw }> = [
  { place: 'projets', label: 'Projets', to: '/projets' },
  { place: 'parcours', label: 'Parcours', to: '/parcours' },
  { place: 'concepts', label: 'Concepts', to: '/concepts' },
  { place: 'contact', label: 'Contact', to: { hash: '#contact' } },
]

const { isNight } = useTheme()
const reducedMotion = useReducedMotion()
const canvas = useTemplateRef('canvas')
const pinElements = new Map<Place, HTMLElement>()
let scene: HarborScene | null = null

function registerPin(place: Place, pin: Element | ComponentPublicInstance | null) {
  const element = pin && '$el' in pin ? pin.$el : pin
  if (element instanceof HTMLElement) pinElements.set(place, element)
  else pinElements.delete(place)
}

/** Appelé à chaque image : on écrit directement dans le DOM, sans passer par la réactivité. */
function placePins(places: Places, view: { width: number; small: boolean }) {
  const margin = view.small ? 40 : 60
  const ceiling = view.small ? 2 : 84
  for (const [place, element] of pinElements) {
    const [x, y] = places[place]
    const halfWidth = element.offsetWidth / 2
    const left = Math.min(view.width - halfWidth - 6, x) - halfWidth
    const top = Math.max(ceiling, y - element.offsetHeight)
    element.style.visibility = x > margin && x < view.width + 24 ? 'visible' : 'hidden'
    element.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`
  }
}

onMounted(() => {
  if (!canvas.value) return
  scene = new HarborScene(canvas.value, {
    stages,
    cargo: projects.map(({ label, paint, status }) => ({
      label,
      paint: PAINTS[status === 'building' ? 'chantier' : paint],
    })),
    night: isNight.value,
    reducedMotion: reducedMotion.value,
    introStageId: 'track-and-train',
    onFrame: placePins,
  })
})

onBeforeUnmount(() => scene?.destroy())

watch(isNight, (night) => scene?.setNight(night))
watch(reducedMotion, (reduced) => scene?.setReducedMotion(reduced))
watch(selectedId, (id) => scene?.select(id))

useEventListener(
  'scroll',
  () => {
    const rect = canvas.value?.getBoundingClientRect()
    if (rect?.height) scene?.setScroll(-rect.top / rect.height)
  },
  { passive: true },
)

function followPointer(event: PointerEvent) {
  if (event.pointerType !== 'touch') scene?.pointerMove(event.clientX, event.clientY)
}

function forgetPointer() {
  scene?.pointerLeave()
}

function pickContainer(event: MouseEvent) {
  const id = scene?.pick(event.clientX, event.clientY)
  if (id) selectedId.value = id
}
</script>

<template>
  <section class="hero" @pointermove="followPointer" @pointerleave="forgetPointer">
    <div class="wrap hero__text">
      <h1 class="display title-1 hero__title">Du code, livré à bon port.</h1>
      <p class="lead hero__lead">{{ profile.tagline }}</p>
      <div class="actions hero__actions">
        <Button as-child><RouterLink to="/projets">Voir les projets</RouterLink></Button>
        <Button variant="outline" as-child>
          <RouterLink :to="{ hash: '#contact' }">Me contacter</RouterLink>
        </Button>
      </div>
    </div>

    <div class="hero__scene">
      <canvas
        ref="canvas"
        role="img"
        aria-label="Port de marchandises en 3D. Les conteneurs empilés sur le quai représentent mon parcours de 2018 à 2025, le navire porte mes projets, le phare mène aux concepts techniques."
        @click="pickContainer"
      />
      <RouterLink
        v-for="pin in pins"
        :key="pin.place"
        :ref="(element) => registerPin(pin.place, element as ComponentPublicInstance | null)"
        :to="pin.to"
        class="pin"
        :aria-current="undefined"
      >
        <span>{{ pin.label }}</span>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  height: 836px;
  margin-top: calc(var(--header-height) * -1);
  overflow: hidden;
}

.hero__text {
  position: relative;
  z-index: 2;
  padding-top: 104px;
  pointer-events: none; /* les conteneurs restent cliquables sous le texte */
}

.hero__actions > * {
  pointer-events: auto;
}

.hero__title {
  max-width: 7.2em;
}

.hero__lead {
  max-width: 27em;
  margin: 22px 0 28px;
}

.hero__scene,
.hero__scene canvas {
  position: absolute;
  inset: 0;
}

.hero__scene canvas {
  width: 100%;
  height: 100%;
  touch-action: pan-y;
}

.pin {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 3;
  height: 62px;
  visibility: hidden;
}

.pin span {
  display: flex;
  align-items: center;
  height: 38px;
  padding: 0 14px;
  border-radius: 3px;
  background: var(--foreground);
  color: var(--background);
  font-size: 0.95rem;
  font-weight: 700;
  transition:
    background-color 0.2s,
    color 0.2s;
}

.pin::after {
  content: '';
  position: absolute;
  top: 38px;
  left: 50%;
  width: 2px;
  height: 24px;
  background: var(--foreground);
}

.pin:hover span {
  background: var(--primary);
  color: var(--primary-foreground);
}

@media (max-width: 820px) {
  .hero {
    height: auto;
    margin-top: 0;
  }

  .hero__text {
    padding-top: 36px;
  }

  .hero__lead {
    margin: 18px 0 22px;
    font-size: 1.08rem;
  }

  .hero__scene {
    position: relative;
    inset: auto;
    height: 390px;
    margin-top: -6px;
  }

  .pin {
    height: 50px;
  }

  .pin span {
    height: 32px;
    padding: 0 10px;
    font-size: 0.88rem;
  }

  .pin::after {
    top: 32px;
    height: 18px;
  }
}
</style>
