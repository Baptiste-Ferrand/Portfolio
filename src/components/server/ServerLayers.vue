<script setup lang="ts">
import { raspberryServer } from '@/data/raspberry-server.data'

const { board, managers } = raspberryServer
</script>

<template>
  <div>
    <section v-for="manager in managers" :key="manager.tool" class="manager">
      <div class="manager__text">
        <h3 class="display title-3">{{ manager.tool }}</h3>
        <p class="font-bold">{{ manager.approach }}</p>
        <p class="text-muted-foreground">{{ manager.text }}</p>
        <p>
          <a class="manager__link" :href="manager.repository.url" target="_blank" rel="noopener">
            {{ manager.repository.name }}
          </a>
        </p>
      </div>
      <div class="manager__layers">
        <ul v-for="layer in manager.layers" :key="layer.name" class="layer" :aria-label="layer.name">
          <li v-for="item in layer.items" :key="item" class="container-face" :class="`paint-${layer.paint}`">
            {{ item }}
          </li>
        </ul>
      </div>
    </section>
    <div class="quay" />
    <p class="board">{{ board }}</p>
  </div>
</template>

<style scoped>
.manager {
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr);
  gap: 44px;
  align-items: end;
}

/* Là où Ansible passe la main à Argo CD */
.manager + .manager {
  margin-top: 3px;
}

.manager + .manager .manager__text {
  padding-top: 22px;
  border-top: 2px solid var(--border);
}

.manager__text {
  display: grid;
  gap: 4px;
  align-self: stretch;
  align-content: start;
  padding-bottom: 24px;
}

.manager__link {
  font-weight: 650;
  text-decoration: underline 2px var(--primary);
  text-underline-offset: 0.25em;
}

.manager__layers,
.layer {
  display: grid;
  gap: 3px;
}

.layer {
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
}

.layer li {
  min-height: 92px;
  font-size: 1rem;
  font-stretch: 112%;
}

.quay {
  height: 12px;
  margin-inline: -56px;
  border-bottom: 5px solid var(--primary);
  background: var(--foreground);
}

.board {
  padding-top: 12px;
  color: var(--muted-foreground);
  font-stretch: 115%;
  font-weight: 700;
  text-align: right;
}

@media (max-width: 1080px) {
  .manager {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .manager__text {
    padding-bottom: 16px;
  }

  .manager + .manager {
    margin-top: 32px;
  }

  .manager + .manager .manager__text {
    padding-top: 0;
    border-top: 0;
  }

  .layer li {
    font-size: 0.92rem;
    font-stretch: 100%;
  }
}

@media (max-width: 820px) {
  .layer {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    grid-auto-flow: row;
  }

  .layer li {
    grid-column: span 2;
    min-height: 62px;
  }

  /* Cinq éléments : trois, puis deux qui remplissent la rangée. */
  .layer li:nth-child(n + 4) {
    grid-column: span 3;
  }

  .quay {
    margin-inline: -20px;
  }
}
</style>
