<script setup lang="ts">
import { computed, ref } from 'vue'
import DemoStatus from '@/components/concepts/DemoStatus.vue'

const inbound = [
  { name: 'Contrôleur REST', sentence: 'Un contrôleur REST' },
  { name: 'CLI', sentence: 'Une CLI' },
  { name: 'Consumer Kafka', sentence: 'Un consumer Kafka' },
]
const outbound = [
  { name: 'Base SQL', sentence: 'une base SQL' },
  { name: 'Base NoSQL', sentence: 'une base NoSQL' },
  { name: 'En mémoire, pour les tests', sentence: 'un adapter en mémoire' },
]

const input = ref(0)
const output = ref(0)

const status = computed(
  () =>
    `${inbound[input.value]!.sentence} appelle le cas d’usage, ${outbound[output.value]!.sentence} implémente le port sortant. Le domaine n’a pas changé d’une ligne.`,
)
</script>

<template>
  <div>
    <h2 class="display title-2">Changez la technique, le métier ne bouge pas</h2>
    <div class="hexagon-demo">
      <div class="adapters" role="group" aria-label="Adapters entrants">
        <button
          v-for="(adapter, index) in inbound"
          :key="adapter.name"
          type="button"
          class="adapter adapter--inbound"
          :aria-pressed="index === input"
          @click="input = index"
        >
          {{ adapter.name }}
        </button>
      </div>

      <div class="core">
        <svg viewBox="0 0 400 350" aria-hidden="true">
          <path d="M8 168v18l92 156h200l92-156v-18z" fill="#0b2a3c" />
          <path d="M100 10h200l92 158-92 158H100L8 168z" fill="var(--paint-ecole)" />
          <circle cx="200" cy="168" r="84" fill="#17498a" />
        </svg>
        <p class="core__domain">
          <span>Domaine<br /><small>et cas d’usage</small></span>
        </p>
        <p class="port port--in">Port entrant<code>CreateOrderUseCase</code></p>
        <p class="port port--out">Port sortant<code>OrderRepository</code></p>
      </div>

      <div class="adapters" role="group" aria-label="Adapters sortants">
        <button
          v-for="(adapter, index) in outbound"
          :key="adapter.name"
          type="button"
          class="adapter adapter--outbound"
          :aria-pressed="index === output"
          @click="output = index"
        >
          {{ adapter.name }}
        </button>
      </div>
    </div>
    <DemoStatus><p aria-live="polite">{{ status }}</p></DemoStatus>
  </div>
</template>

<style scoped>
.hexagon-demo {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 38px;
  align-items: center;
  margin-top: 34px;
}

.adapters {
  display: grid;
  gap: 12px;
}

.adapter {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 62px;
  padding: 0 18px;
  background: var(--muted);
  font-weight: 700;
  text-align: left;
  transition:
    transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1),
    background-color 0.3s;
}

.adapter:hover {
  background: var(--border);
}

/* Le câble qui se branche sur le port */
.adapter::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 0;
  height: 6px;
  margin-top: -3px;
  background: var(--primary);
  transition: width 0.45s;
}

.adapter--inbound::after {
  left: 100%;
}

.adapter--outbound::after {
  right: 100%;
}

.adapter[aria-pressed='true'] {
  background: var(--primary);
  color: var(--primary-foreground);
  transform: translateX(var(--plug));
}

.adapter[aria-pressed='true']::after {
  width: 130px;
}

.adapter--inbound {
  --plug: 18px;
}

.adapter--outbound {
  --plug: -18px;
}

.core {
  position: relative;
  z-index: 1;
}

.core svg {
  width: 100%;
}

.core__domain {
  position: absolute;
  inset: 0 0 4%;
  display: grid;
  place-items: center;
  color: #fff;
  font-stretch: 115%;
  font-weight: 800;
  line-height: 1.2;
  text-align: center;
}

.core__domain small {
  font-size: 0.9rem;
  font-stretch: 100%;
  font-weight: 500;
}

.port {
  position: absolute;
  top: 50%;
  width: 35%;
  padding: 8px 10px;
  background: var(--card);
  box-shadow: 0 0 0 3px var(--foreground);
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
  transform: translateY(-50%);
}

.port--in {
  left: 0;
}

.port--out {
  right: 0;
}

.port code {
  display: block;
  font-family: inherit;
  font-size: 0.82rem;
  font-stretch: 85%;
  font-weight: 500;
}

@media (max-width: 1080px) {
  .hexagon-demo {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr);
    gap: 26px;
  }

  /* Les ports se rapprochent : le nom du domaine passe au-dessus d'eux. */
  .core__domain {
    inset: 0 0 32%;
  }

  .port {
    width: 38%;
    padding: 7px;
  }

  .port code {
    font-size: 0.72rem;
    font-stretch: 78%;
  }
}

@media (max-width: 820px) {
  .hexagon-demo {
    grid-template-columns: minmax(0, 1fr);
  }

  .adapters {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }

  .adapter {
    padding: 8px 10px;
    font-size: 0.92rem;
    line-height: 1.25;
  }

  .adapter::after {
    display: none;
  }

  .adapter[aria-pressed='true'] {
    transform: translateY(var(--plug));
  }

  .adapter--inbound {
    --plug: 8px;
  }

  .adapter--outbound {
    --plug: -8px;
  }
}
</style>
