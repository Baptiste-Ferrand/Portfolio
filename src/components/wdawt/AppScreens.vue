<script setup lang="ts">
interface Screen {
  src: string
  alt: string
  width: number
  height: number
}

defineProps<{
  desktop: Screen
  mobile: Screen
  caption: string
  /** Le téléphone passe à gauche. */
  reversed?: boolean
}>()
</script>

<template>
  <figure class="screens" :class="{ 'screens--reversed': reversed }">
    <img class="screens__desktop" v-bind="desktop" loading="lazy" decoding="async" />
    <img class="screens__mobile" v-bind="mobile" loading="lazy" decoding="async" />
    <figcaption class="text-muted-foreground">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.screens {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 90px 190px;
  align-items: end;
}

.screens__desktop,
.screens__mobile {
  grid-row: 1;
  width: 100%;
  height: auto;
  box-shadow: 0 0 0 3px var(--foreground);
}

.screens__desktop {
  grid-column: 1 / 3;
}

.screens__mobile {
  z-index: 1;
  grid-column: 2 / 4;
  margin-bottom: -36px;
}

.screens figcaption {
  grid-column: 1;
  padding-top: 14px;
}

.screens--reversed {
  grid-template-columns: 190px 90px minmax(0, 1fr);
}

.screens--reversed .screens__desktop {
  grid-column: 2 / 4;
}

.screens--reversed .screens__mobile {
  grid-column: 1 / 3;
}

.screens--reversed figcaption {
  grid-column: 3;
  padding-left: 20px;
}

@media (max-width: 1080px) {
  .screens {
    grid-template-columns: minmax(0, 1fr) 70px 130px;
  }

  .screens--reversed {
    grid-template-columns: 130px 70px minmax(0, 1fr);
  }
}

@media (max-width: 820px) {
  .screens,
  .screens--reversed {
    grid-template-columns: minmax(0, 1fr) 18% 14%;
  }

  .screens .screens__desktop {
    grid-column: 1 / 4;
    margin-bottom: 56px;
  }

  .screens .screens__mobile {
    grid-column: 2 / 4;
    margin-bottom: 0;
  }

  .screens figcaption {
    grid-column: 1 / 4;
    padding-left: 0;
  }
}
</style>
