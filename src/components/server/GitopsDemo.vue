<script setup lang="ts">
import { computed, ref } from 'vue'
import DemoStatus from '@/components/concepts/DemoStatus.vue'
import { Button } from '@/components/ui/button'
import { useTimeline } from '@/composables/useTimeline'
import { imageDigest } from '@/lib/digest'

interface App {
  id: string
  name: string
}

const NEW_APP: App = { id: 'nouveau-projet', name: 'Nouveau projet' }
const STARTING_APPS: App[] = [
  { id: 'portfolio', name: 'Portfolio' },
  { id: 'track-and-train', name: 'Track&Train' },
  { id: 'wdawt-dev', name: 'WDAWT' },
]
const DIGEST_SEED = 3
/** Temps laissé pour voir l'écart, puis pour voir Argo CD le corriger. */
const DETECTION = 1500
const SYNC = 1300

const syncLabels = { synced: 'Synchronisé', drifted: 'Écart détecté', syncing: 'Synchronisation' }

const { after } = useTimeline()

/** Ce que Git et le registre d'images décrivent… */
const declared = ref<App[]>([...STARTING_APPS])
const published = ref(0)
/** … et ce qui tourne réellement sur le serveur. */
const running = ref<App[]>([...STARTING_APPS])
const deployed = ref(0)
const stoppedId = ref<string | null>(null)

const sync = ref<keyof typeof syncLabels>('synced')
const status = ref('Le serveur correspond au dépôt. Provoquez un écart.')

const isBusy = computed(() => sync.value !== 'synced')
const hasNewApp = computed(() => declared.value.includes(NEW_APP))

function details(app: App) {
  if (app.id === stoppedId.value) return 'arrêté'
  return app.id === 'portfolio' ? `sha256:${imageDigest(deployed.value, DIGEST_SEED)}` : 'en marche'
}

/** Crée un écart, laisse Argo CD le repérer, puis le corrige. */
function reconcile(step: { cause: () => void; notice: string; fix: () => void; result: string }) {
  if (isBusy.value) return
  step.cause()
  sync.value = 'drifted'
  status.value = step.notice
  after(DETECTION, () => (sync.value = 'syncing'))
  after(DETECTION + SYNC, () => {
    step.fix()
    sync.value = 'synced'
    status.value = step.result
  })
}

function toggleNewApp() {
  const isAdding = !hasNewApp.value
  const target = isAdding ? [...STARTING_APPS, NEW_APP] : [...STARTING_APPS]
  reconcile({
    cause: () => (declared.value = target),
    notice: isAdding
      ? 'Un fichier vient d’être fusionné sur main, mais l’application n’existe pas encore.'
      : 'Le fichier a été retiré de Git, mais l’application tourne toujours.',
    fix: () => (running.value = target),
    result: isAdding ? 'Argo CD a créé l’application.' : 'Argo CD a supprimé l’application.',
  })
}

function publishVersion() {
  reconcile({
    cause: () => published.value++,
    notice: 'Une nouvelle image du portfolio est publiée. Image Updater repère son digest.',
    fix: () => (deployed.value = published.value),
    result: 'La nouvelle version du portfolio est en ligne.',
  })
}

function stopApp() {
  reconcile({
    cause: () => (stoppedId.value = 'track-and-train'),
    notice: 'Track&Train a été arrêté à la main. Ce n’est pas ce que Git décrit.',
    fix: () => (stoppedId.value = null),
    result: 'Argo CD a annulé la modification : Track&Train tourne à nouveau.',
  })
}
</script>

<template>
  <div>
    <h2 class="display title-2">Changez Git, le serveur suit</h2>
    <p class="mt-4 max-w-[62ch] text-pretty">
      Tout est accéléré ici. En vrai, Argo CD relit le dépôt toutes les 3 minutes environ.
    </p>

    <div class="gitops">
      <div>
        <h3 class="display title-3">Git, l'état voulu</h3>
        <TransitionGroup tag="ul" name="line" class="file">
          <li v-for="app in declared" :key="app.id" :class="{ 'text-primary': app.id === NEW_APP.id }">
            apps/{{ app.id }}.yaml
          </li>
        </TransitionGroup>
        <p class="registry">
          <span class="text-muted-foreground">Dernière image du portfolio</span>
          <strong>sha256:{{ imageDigest(published, DIGEST_SEED) }}</strong>
        </p>
      </div>

      <div class="controller" :class="`controller--${sync}`">
        <p class="controller__name display">Argo CD</p>
        <p class="controller__sync">{{ syncLabels[sync] }}</p>
      </div>

      <div>
        <h3 class="display title-3">Le serveur, l'état réel</h3>
        <TransitionGroup tag="ul" name="crate" class="cluster">
          <li
            v-for="app in running"
            :key="app.id"
            class="container-face app"
            :class="[app.id === NEW_APP.id ? 'paint-entreprise' : 'paint-projet', { 'app--stopped': app.id === stoppedId }]"
          >
            <span>{{ app.name }}</span>
            <small>{{ details(app) }}</small>
          </li>
        </TransitionGroup>
      </div>
    </div>

    <DemoStatus>
      <Button :disabled="isBusy" @click="toggleNewApp">
        {{ hasNewApp ? 'Retirer le projet' : 'Ajouter un projet' }}
      </Button>
      <Button variant="outline" :disabled="isBusy" @click="publishVersion">Publier une version</Button>
      <Button variant="outline" :disabled="isBusy" @click="stopApp">Arrêter une application</Button>
      <p class="flex-[1_1_260px]" aria-live="polite">{{ status }}</p>
    </DemoStatus>
  </div>
</template>

<style scoped>
.gitops {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 190px minmax(0, 1.35fr);
  gap: 28px;
  margin-top: 34px;
}

.file {
  position: relative;
  min-height: 150px;
  margin-top: 14px;
  padding: 16px 18px;
  background: #0b2a3c;
  color: #e8f0f1;
  font-stretch: 92%;
  line-height: 1.7;
}

/* Toujours sur deux lignes : la hauteur ne bouge pas quand le digest change. */
.registry {
  display: grid;
  gap: 2px;
  margin-top: 3px;
  padding: 12px 18px;
  background: var(--muted);
}

/* Argo CD, entre les deux, relie l'état voulu à l'état réel. */
.controller {
  position: relative;
  display: grid;
  grid-template-rows: 1fr auto 1fr;
}

.controller::before {
  content: '';
  position: absolute;
  top: 50%;
  right: -28px;
  left: -28px;
  height: 6px;
  margin-top: -3px;
  background: var(--foreground);
  transition: background-color 0.3s;
}

.controller__name,
.controller__sync {
  position: relative;
  text-align: center;
}

.controller__name {
  align-self: end;
  padding-bottom: 10px;
  font-size: 1.35rem;
}

.controller__sync {
  padding: 6px 8px;
  border-radius: 2px;
  background: var(--paint-projet);
  color: #fff;
  font-size: 0.94rem;
  font-weight: 750;
  transition: background-color 0.3s;
}

.controller--drifted .controller__sync {
  background: var(--paint-entreprise);
}

.controller--syncing .controller__sync,
.controller--syncing::before {
  background: var(--primary);
}

.controller--syncing .controller__sync {
  color: var(--primary-foreground);
}

.cluster {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 100px;
  gap: 3px;
  min-height: 203px;
  margin-top: 14px;
}

.app {
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 6px;
  transition:
    transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.3s,
    filter 0.3s;
}

.app small {
  font-size: 0.86rem;
  font-stretch: 90%;
  font-weight: 600;
}

.app--stopped {
  filter: grayscale(1);
  opacity: 0.55;
}

/* Le conteneur descend du portique ; retiré, il y remonte. */
.crate-enter-from,
.crate-leave-to {
  opacity: 0;
  transform: translateY(-56px);
}

.line-enter-active,
.line-leave-active {
  transition: opacity 0.3s;
}

.line-enter-from,
.line-leave-to {
  opacity: 0;
}

@media (max-width: 1080px) {
  .gitops {
    grid-template-columns: minmax(0, 1fr);
  }

  .controller {
    grid-template-rows: auto auto;
    justify-content: center;
    margin-block: -28px;
    padding-block: 28px;
  }

  .controller::before {
    inset: 0 auto 0 50%;
    width: 6px;
    height: auto;
    margin: 0 0 0 -3px;
  }

  .controller__name,
  .controller__sync {
    width: 190px;
  }

  .controller__name {
    padding-top: 10px;
    background: var(--card);
  }
}
</style>
