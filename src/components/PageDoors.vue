<script setup lang="ts">
import { usePageDoors } from '@/composables/usePageDoors'

const { doors } = usePageDoors()
</script>

<template>
  <div v-if="doors.phase !== 'idle'" class="doors" :class="`doors--${doors.phase}`" aria-hidden="true">
    <div class="door door--left" :class="`paint-${doors.paint}`">
      <span class="door__label display">{{ doors.label }}</span>
    </div>
    <div class="door door--right" :class="`paint-${doors.paint}`" />
  </div>
</template>

<style scoped>
.doors {
  position: fixed;
  inset: 0;
  z-index: 60;
  overflow: hidden;
  perspective: 1800px;
}

.doors--opening {
  pointer-events: none;
}

.door {
  position: absolute;
  inset-block: 0;
  width: 50.1%;
  background-image: var(--corrugation), linear-gradient(rgb(4 20 32 / 0.18), rgb(4 20 32 / 0.18));
  box-shadow: inset 0 0 0 10px rgb(4 20 32 / 0.3);
}

/* Barres de fermeture */
.door::after {
  content: '';
  position: absolute;
  inset-block: 0;
  width: 12px;
  background: rgb(4 20 32 / 0.42);
  box-shadow: -90px 0 0 rgb(4 20 32 / 0.42);
}

.door--left {
  left: 0;
  transform-origin: left;
}

.door--left::after {
  right: 60px;
}

.door--right {
  right: 0;
  transform-origin: right;
}

.door--right::after {
  left: 150px;
}

.door__label {
  position: absolute;
  top: 50%;
  left: 56px;
  font-size: clamp(2rem, 5vw, 5rem);
  transform: translateY(-50%);
}

/* Durées reprises dans usePageDoors.ts */
.doors--closing .door {
  animation: close 0.4s cubic-bezier(0.5, 0, 0.2, 1);
}

.doors--opening .door {
  animation: open 0.62s cubic-bezier(0.6, 0, 0.3, 1) forwards;
}

.door--left {
  --ajar: rotateY(-108deg);
}

.door--right {
  --ajar: rotateY(108deg);
}

@keyframes close {
  from {
    transform: var(--ajar);
  }
}

@keyframes open {
  to {
    transform: var(--ajar);
  }
}
</style>
