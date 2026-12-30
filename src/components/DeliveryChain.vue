<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { useTimeline } from '@/composables/useTimeline'
import { imageDigest } from '@/lib/digest'

const stations = [
  { name: 'GitHub Actions', text: 'Le merge sur la branche develop déclenche le pipeline.' },
  { name: 'Docker', text: 'Le front et le back sont packagés chacun dans une image.' },
  { name: 'Tag et changelog', text: 'Un nouveau tag est généré, le changelog est mis à jour.' },
  { name: 'GitHub Packages', text: 'Les images versionnées sont hébergées dans le registre.' },
  { name: 'Watchtower', text: 'Il voit que le tag pointe vers un nouveau digest.' },
  { name: 'Serveur à la maison', text: 'L’image est téléchargée, le conteneur recréé et redémarré.' },
]

const START_DELAY = 700
const HOP_DURATION = 900

const reducedMotion = useReducedMotion()
const { after } = useTimeline()

const station = ref(0)
const isHopping = ref(false)
const isRunning = ref(false)
const deliveries = ref(0)
const build = ref(0)

const isStarted = computed(() => isRunning.value || deliveries.value > 0)

const status = computed(() => {
  if (isRunning.value) return stations[station.value]!.name
  if (deliveries.value) return 'La nouvelle version tourne sur le serveur.'
  return 'Simulation de la chaîne réelle.'
})

const buttonLabel = computed(() => {
  if (isRunning.value) return 'Livraison en cours'
  return deliveries.value ? 'Merger à nouveau' : 'Merger sur develop'
})

function merge() {
  if (isRunning.value) return
  isRunning.value = true
  station.value = 0
  build.value++

  const pace = reducedMotion.value ? 500 : 1500
  for (let next = 1; next < stations.length; next++) {
    const arrival = START_DELAY + (next - 1) * pace
    after(arrival, () => {
      station.value = next
      isHopping.value = true
    })
    after(arrival + HOP_DURATION, () => (isHopping.value = false))
  }
  after(START_DELAY + (stations.length - 2) * pace + 1000, () => {
    isRunning.value = false
    deliveries.value++
  })
}
</script>

<template>
  <div>
    <div class="chain" :style="{ '--station': station }">
      <div class="cargo" :class="{ 'cargo--hopping': isHopping }" aria-hidden="true">
        <span class="cargo__box corrugated" :class="{ 'cargo__box--raw': station === 0 }">
          {{ imageDigest(build, 1) }}
        </span>
      </div>
      <ol class="stations">
        <li
          v-for="(item, index) in stations"
          :key="item.name"
          class="station"
          :class="{ 'station--active': isStarted && index === station }"
        >
          <strong class="station__name">{{ item.name }}</strong>
          <p class="station__text">{{ item.text }}</p>
        </li>
      </ol>
    </div>

    <div class="groundwork">
      <strong class="display title-3">Ansible a préparé le quai</strong>
      <p>
        Pare-feu, redirections Nginx, certificats Certbot, paquets, docker-compose et secrets dans Ansible Vault.
      </p>
    </div>

    <div class="actions mt-8">
      <Button :disabled="isRunning" @click="merge">{{ buttonLabel }}</Button>
      <slot />
      <p class="text-muted-foreground" aria-live="polite">{{ status }}</p>
    </div>
  </div>
</template>

<style scoped>
.chain {
  position: relative;
  margin-top: 56px;
  padding-top: 112px;
}

.stations {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  border-top: 6px solid var(--foreground);
}

.station {
  padding: 20px 20px 24px 0;
}

.station::before {
  content: '';
  display: block;
  width: 4px;
  height: 18px;
  margin: -20px 0 14px;
  background: var(--foreground);
}

.station__name {
  display: table;
  margin-bottom: 6px;
  font-stretch: 112%;
  font-weight: 750;
  line-height: 1.25;
}

.station__text {
  color: var(--muted-foreground);
  font-size: 0.95rem;
  line-height: 1.5;
}

.station--active .station__name {
  box-shadow: inset 0 -0.55em 0 var(--primary);
}

:global(.dark) .station--active .station__name {
  background: var(--primary);
  color: var(--primary-foreground);
}

.station--active .station__text {
  color: var(--foreground);
}

/* Le conteneur qui avance de station en station */
.cargo {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(100% / 6);
  height: 112px;
  transform: translateX(calc(var(--station) * 100%));
  transition: transform 0.85s cubic-bezier(0.6, 0, 0.2, 1);
}

.cargo__box {
  position: absolute;
  bottom: 0;
  left: 0;
  display: grid;
  place-items: center;
  width: 124px;
  height: 62px;
  background-color: var(--paint-projet);
  box-shadow: inset 0 0 0 3px rgb(4 20 32 / 0.28);
  color: #fff;
  font-size: 0.86rem;
  font-stretch: 112%;
  font-weight: 800;
  transition: background-color 0.4s;
}

/* Avant Docker, ce n'est encore que du code : pas de peinture. */
.cargo__box--raw {
  background-color: #7f969e;
}

.cargo--hopping .cargo__box {
  --hop: translateY(-44px);
  animation: hop 0.85s cubic-bezier(0.4, 0, 0.3, 1);
}

@keyframes hop {
  50% {
    transform: var(--hop);
  }
}

.groundwork {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 6px 28px;
  align-items: baseline;
  margin-top: 28px;
  padding: 22px 26px;
  background: var(--muted);
}

@media (max-width: 820px) {
  .chain {
    padding-top: 0;
    padding-left: 92px;
  }

  .stations {
    grid-template-columns: minmax(0, 1fr);
    border-top: 0;
    border-left: 6px solid var(--foreground);
  }

  .station {
    height: 124px;
    padding: 0 0 0 20px;
  }

  .station::before {
    display: none;
  }

  .cargo {
    width: 84px;
    height: 124px;
    transform: translateY(calc(var(--station) * 100%));
  }

  .cargo__box {
    top: 0;
    bottom: auto;
    width: 78px;
    height: 42px;
    font-size: 0.68rem;
  }

  .cargo--hopping .cargo__box {
    --hop: translateX(-10px);
  }

  .groundwork {
    grid-template-columns: minmax(0, 1fr);
    padding: 20px;
  }
}
</style>
