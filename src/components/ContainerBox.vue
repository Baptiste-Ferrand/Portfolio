<script setup lang="ts">
import type { StageDomain } from '@/types/stage'
import { ref } from 'vue'
import { useReducedMotion } from '@/composables/useReducedMotion'

defineProps<{
  paint: StageDomain
  /** Conteneur en cours de montage : seule l'ossature est dessinée. */
  wireframe?: boolean
  large?: boolean
}>()

const reducedMotion = useReducedMotion()
const tilt = ref({ x: 0, y: 0 })

function followPointer(event: PointerEvent) {
  if (event.pointerType === 'touch' || reducedMotion.value) return
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  tilt.value = {
    x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
    y: ((event.clientY - rect.top) / rect.height - 0.5) * -2,
  }
}

function rest() {
  tilt.value = { x: 0, y: 0 }
}
</script>

<template>
  <div v-if="wireframe" class="stage">
    <div class="face face--wireframe"><slot /></div>
  </div>
  <div
    v-else
    class="stage"
    :class="{ 'stage--large': large }"
    :style="{ '--tilt-x': tilt.x, '--tilt-y': tilt.y }"
    @pointermove="followPointer"
    @pointerleave="rest"
  >
    <div class="box">
      <div class="box__top" :class="`paint-${paint}`" />
      <div class="box__side" :class="`paint-${paint}`" />
      <div class="face corrugated" :class="`paint-${paint}`"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.stage {
  --depth: 110px;
  perspective: 2800px;
}

.box {
  position: relative;
  transform: rotateX(calc(-11deg + var(--tilt-y) * 7deg)) rotateY(calc(21deg + var(--tilt-x) * 10deg));
  transform-style: preserve-3d;
  transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.face {
  position: relative;
  display: grid;
  place-items: center;
  height: 250px;
  padding: 0 40px;
  box-shadow: inset 0 0 0 5px rgb(4 20 32 / 0.28);
  font-size: clamp(2rem, 4.6vw, 4rem);
}

.stage--large .face {
  height: 330px;
  padding: 0 7%;
}

.face--wireframe {
  background-image: repeating-linear-gradient(90deg, var(--border) 0 2px, transparent 2px 16px);
  box-shadow: inset 0 0 0 5px var(--border);
}

.box__top,
.box__side {
  position: absolute;
}

.box__top {
  inset: 0 0 auto;
  height: var(--depth);
  background-image: linear-gradient(rgb(255 255 255 / 0.16), rgb(255 255 255 / 0.16));
  transform: translateY(calc(var(--depth) * -1)) rotateX(90deg);
  transform-origin: bottom;
}

.box__side {
  inset: 0 auto 0 0;
  width: var(--depth);
  background-image: linear-gradient(rgb(4 20 32 / 0.34), rgb(4 20 32 / 0.34));
  transform: rotateY(90deg);
  transform-origin: left;
}

@media (max-width: 820px) {
  .stage {
    padding: 12px 6px 0;
  }

  .box {
    transform: rotateX(-9deg) rotateY(15deg);
  }

  .face {
    height: 150px;
  }

  .stage--large .face {
    height: 170px;
  }
}
</style>
