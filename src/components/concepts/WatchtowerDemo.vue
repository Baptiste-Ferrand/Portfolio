<script setup lang="ts">
import { computed, ref } from 'vue'
import logo from '@/assets/watchtower.webp'
import DemoStatus from '@/components/concepts/DemoStatus.vue'
import { Button } from '@/components/ui/button'
import { useTimeline } from '@/composables/useTimeline'
import { imageDigest } from '@/lib/digest'

const steps = [
  'Vérifier si une version plus récente existe',
  'Télécharger la nouvelle image',
  'Arrêter le conteneur',
  'Recréer et relancer le conteneur',
]
/** Rang des deux étapes qui touchent au serveur. */
const STOP = 2
const RESTART = 3
const FIRST_CHECK = 900
const STEP_DURATION = 1400

const { after } = useTimeline()

const published = ref(0)
const deployed = ref(0)
/** Étape en cours, ou null quand Watchtower est au repos. */
const step = ref<number | null>(null)
const isUpdating = ref(false)

const isServerUp = computed(() => step.value !== STOP)

const status = computed(() => {
  if (step.value === STOP) return 'C’est ici que se cache l’interruption potentielle.'
  if (isUpdating.value) return 'Watchtower compare les deux digests.'
  return published.value ? 'Les deux digests sont identiques, le service est à jour.' : ''
})

function publish() {
  if (isUpdating.value) return
  isUpdating.value = true
  published.value++
  steps.forEach((_, index) => {
    after(FIRST_CHECK + index * STEP_DURATION, () => {
      step.value = index
      if (index === RESTART) deployed.value = published.value
    })
  })
  after(FIRST_CHECK + steps.length * STEP_DURATION, () => {
    step.value = null
    isUpdating.value = false
  })
}
</script>

<template>
  <div>
    <h2 class="display title-2">Publiez une image, le phare fait le reste</h2>
    <div class="harbor">
      <img :src="logo" alt="Logo de Watchtower, un phare" width="400" height="400" class="harbor__logo" />
      <div>
        <p class="image corrugated paint-projet">sha256:{{ imageDigest(published, 5) }}</p>
        <p class="caption"><strong>Registre</strong><br />Dernière image publiée</p>
      </div>
      <div>
        <p class="image corrugated paint-projet" :class="{ 'image--stopped': !isServerUp }">
          sha256:{{ imageDigest(deployed, 5) }}
        </p>
        <p class="caption">
          <strong>Serveur</strong><br />
          {{ isServerUp ? 'Conteneur en marche' : 'Conteneur arrêté, service interrompu' }}
        </p>
      </div>
    </div>
    <ol class="steps">
      <li v-for="(label, index) in steps" :key="label" :class="{ active: index === step }">{{ label }}</li>
    </ol>
    <DemoStatus>
      <Button :disabled="isUpdating" @click="publish">Publier une nouvelle image</Button>
      <p aria-live="polite">{{ status }}</p>
    </DemoStatus>
  </div>
</template>

<style scoped>
.harbor {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px 44px;
  align-items: center;
  margin-top: 30px;
}

.image {
  display: flex;
  align-items: center;
  height: 112px;
  padding: 0 16px;
  box-shadow: inset 0 0 0 3px rgb(4 20 32 / 0.28);
  font-size: 1.12rem;
  font-stretch: 122%;
  font-weight: 800;
  line-height: 1.08;
  overflow-wrap: anywhere;
  transition:
    opacity 0.3s,
    filter 0.3s;
}

.image--stopped {
  filter: grayscale(1);
  opacity: 0.55;
}

.caption {
  margin-top: 10px;
  color: var(--muted-foreground);
  font-size: 0.98rem;
}

.caption strong {
  color: var(--foreground);
}

.steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 3px;
  margin-top: 30px;
}

.steps li {
  padding: 14px 16px;
  background: var(--muted);
  font-weight: 650;
  line-height: 1.35;
  transition: background-color 0.3s;
}

.steps .active {
  background: var(--primary);
  color: var(--primary-foreground);
}

@media (max-width: 1080px) {
  .image {
    padding: 0 10px;
    font-size: 0.95rem;
  }
}

@media (max-width: 820px) {
  .harbor {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 20px 14px;
  }

  .harbor__logo {
    grid-column: 1 / -1;
    width: 110px;
  }

  .image {
    height: 84px;
  }

  .steps {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}
</style>
