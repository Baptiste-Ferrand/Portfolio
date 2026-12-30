<script setup lang="ts">
import { wdawt } from '@/data/wdawt.data'

const { inbound, domain, outbound } = wdawt.hexagon
</script>

<template>
  <div class="hexagon">
    <section class="side">
      <h3 class="display title-3">{{ inbound.name }}</h3>
      <p class="text-muted-foreground">{{ inbound.text }}</p>
      <ul class="crates">
        <li v-for="item in inbound.items" :key="item.name" class="container-face" :class="`paint-${inbound.paint}`">
          <span>{{ item.name }}</span>
          <small>{{ item.tool }}</small>
        </li>
      </ul>
    </section>

    <div class="cable cable--right" aria-hidden="true" />

    <section class="side">
      <h3 class="display title-3">{{ domain.name }}</h3>
      <p class="text-muted-foreground">{{ domain.text }}</p>
      <ul class="crates">
        <li v-for="layer in domain.layers" :key="layer.name" class="container-face paint-ecole">
          <span>{{ layer.name }}</span>
          <small>{{ layer.text }}</small>
        </li>
      </ul>
    </section>

    <div class="cable cable--left" aria-hidden="true" />

    <section class="side">
      <h3 class="display title-3">{{ outbound.name }}</h3>
      <p class="text-muted-foreground">{{ outbound.text }}</p>
      <ul class="crates">
        <li v-for="item in outbound.items" :key="item.name" class="container-face" :class="`paint-${outbound.paint}`">
          <span>{{ item.name }}</span>
          <small>{{ item.tool }}</small>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.hexagon {
  display: grid;
  grid-template-rows: auto auto 1fr;
  grid-template-columns: minmax(0, 1fr) 72px minmax(0, 1.25fr) 72px minmax(0, 1fr);
  row-gap: 4px;
}

/* Titres, textes et conteneurs restent alignés d'une colonne à l'autre. */
.side {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}

.crates {
  display: grid;
  grid-auto-rows: 1fr;
  gap: 3px;
  min-height: 372px;
  margin-top: 16px;
}

.crates li {
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 5px;
}

.crates small {
  font-size: 0.9rem;
  font-stretch: 95%;
  font-weight: 550;
}

/* Les dépendances vont toujours vers le domaine : les deux flèches pointent sur lui. */
.cable {
  --head: 18px;
  position: relative;
  grid-row: span 3;
  align-self: end;
  height: 6px;
  margin: 0 10px 183px;
  background: var(--primary);
}

.cable::after {
  content: '';
  position: absolute;
  top: 50%;
  border: calc(var(--head) * 0.75) solid transparent;
  transform: translateY(-50%);
}

.cable--right {
  margin-right: calc(10px + var(--head));
}

.cable--right::after {
  left: 100%;
  border-right-width: 0;
  border-left: var(--head) solid var(--primary);
}

.cable--left {
  margin-left: calc(10px + var(--head));
}

.cable--left::after {
  right: 100%;
  border-right: var(--head) solid var(--primary);
  border-left-width: 0;
}

@media (max-width: 1080px) {
  .hexagon {
    grid-template-columns: minmax(0, 1fr) 48px minmax(0, 1.1fr) 48px minmax(0, 1fr);
  }

  .cable {
    --head: 14px;
    margin-inline: 5px;
  }

  .cable--right {
    margin-right: calc(5px + var(--head));
  }

  .cable--left {
    margin-left: calc(5px + var(--head));
  }
}

@media (max-width: 820px) {
  .hexagon {
    grid-template-rows: none;
    grid-template-columns: minmax(0, 1fr);
    row-gap: 0;
  }

  .side,
  .cable {
    grid-row: auto;
  }

  .side {
    grid-template-rows: none;
    row-gap: 4px;
  }

  .crates {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    grid-auto-rows: 78px;
    min-height: 0;
  }

  .crates li {
    grid-column: span 2;
    font-size: 0.92rem;
    font-stretch: 100%;
  }

  /* Cinq éléments : trois, puis deux qui remplissent la rangée. */
  .crates li:nth-child(n + 4) {
    grid-column: span 3;
  }

  .crates small {
    font-size: 0.84rem;
    font-stretch: 90%;
  }

  .cable {
    justify-self: center;
    width: 6px;
    height: 26px;
  }

  .cable::after {
    top: auto;
    left: 50%;
    border: calc(var(--head) * 0.75) solid transparent;
    transform: translateX(-50%);
  }

  .cable--right {
    margin: 14px 0 calc(16px + var(--head));
  }

  .cable--right::after {
    top: 100%;
    border-top: var(--head) solid var(--primary);
    border-bottom-width: 0;
  }

  .cable--left {
    margin: calc(14px + var(--head)) 0 16px;
  }

  .cable--left::after {
    right: auto;
    bottom: 100%;
    border-top-width: 0;
    border-bottom: var(--head) solid var(--primary);
  }
}
</style>
