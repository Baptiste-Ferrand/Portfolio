<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import DemoStatus from '@/components/concepts/DemoStatus.vue'
import { Button } from '@/components/ui/button'
import { useTimeline } from '@/composables/useTimeline'
import { imageDigest } from '@/lib/digest'

type Kind = 'feat' | 'fix' | 'invalid'

interface PullRequest {
  title: string
  kind: Kind
  effect: string
}

type Version = [major: number, minor: number, patch: number]

const pullRequests: PullRequest[] = [
  { title: 'feat: add health charts', kind: 'feat', effect: 'Une fonctionnalité' },
  { title: 'fix: count foods in pieces', kind: 'fix', effect: 'Une correction' },
  { title: 'Ajout des graphiques', kind: 'invalid', effect: 'Un titre sans préfixe' },
]
const SHA_SEED = 11
/** Temps des contrôles et de la construction de l'image, très raccourci. */
const PIPELINE = 1600

const { after } = useTimeline()

const selected = ref(0)
const isBusy = ref(false)
const merges = ref(0)
const devTag = ref('dev-20261228224937-d3acf24')
/** Ce que develop contient de plus que main, avec le nombre de fusions de chaque titre. */
const pending = shallowRef(new Map<PullRequest, number>())
const released = ref<Version>([0, 7, 2])
const changelog = shallowRef(new Map<PullRequest, number>([[pullRequests[1]!, 1]]))
const status = ref('Choisissez un titre, puis fusionnez.')

const nextVersion = computed<Version>(() => {
  const [major, minor, patch] = released.value
  const hasFeature = [...pending.value.keys()].some(({ kind }) => kind === 'feat')
  return hasFeature ? [major, minor + 1, 0] : [major, minor, patch + 1]
})

/** Comme dans le changelog : les fonctionnalités, puis les corrections. */
function grouped(merged: Map<PullRequest, number>) {
  return [...merged].sort(([a], [b]) => pullRequests.indexOf(a) - pullRequests.indexOf(b))
}

const branches = computed(() => [
  {
    name: 'develop',
    environment: 'Développement, sur le Raspberry Pi',
    image: devTag.value,
    paint: 'paint-projet',
    notesTitle: pending.value.size ? `À publier en v${nextVersion.value.join('.')}` : 'Rien à publier',
    notes: grouped(pending.value),
  },
  {
    name: 'main',
    environment: 'Release GitHub, prête pour la production',
    image: released.value.join('.'),
    paint: 'paint-ecole',
    notesTitle: `Changelog de la v${released.value.join('.')}`,
    notes: grouped(changelog.value),
  },
])

function commitTag() {
  const date = new Date().toISOString().replace(/\D/g, '').slice(0, 14)
  const sha = imageDigest(merges.value, SHA_SEED) + imageDigest(merges.value, SHA_SEED + 1).slice(0, 2)
  return `dev-${date}-${sha}`
}

function run(notice: string, finish: () => void) {
  isBusy.value = true
  status.value = notice
  after(PIPELINE, () => {
    finish()
    isBusy.value = false
  })
}

function merge() {
  const pullRequest = pullRequests[selected.value]!
  if (pullRequest.kind === 'invalid') {
    status.value = 'Le contrôle du titre échoue : GitHub bloque la fusion.'
    return
  }
  run('Les contrôles passent, puis l’image est construite en amd64 et en arm64.', () => {
    merges.value++
    devTag.value = commitTag()
    pending.value = new Map(pending.value).set(pullRequest, (pending.value.get(pullRequest) ?? 0) + 1)
    status.value = 'L’image est publiée, et Argo CD la déploie en développement.'
  })
}

function release() {
  const version = nextVersion.value
  const reason = version[2] === 0 ? 'une fonctionnalité change le deuxième chiffre' : 'une correction change le dernier chiffre'
  run('La CI lit les titres ajoutés depuis la dernière version.', () => {
    released.value = version
    changelog.value = pending.value
    pending.value = new Map()
    status.value = `La v${version.join('.')} est publiée : ${reason}.`
  })
}
</script>

<template>
  <div>
    <h2 class="display title-2">Un titre suffit à calculer la version</h2>
    <p class="mt-4 max-w-[62ch] text-pretty">
      La CI déduit le numéro et le changelog du titre des pull requests fusionnées. Tout est accéléré ici.
    </p>

    <div class="titles" role="group" aria-label="Titre de la pull request">
      <button
        v-for="(pullRequest, index) in pullRequests"
        :key="pullRequest.title"
        type="button"
        class="title"
        :aria-pressed="index === selected"
        @click="selected = index"
      >
        <span>{{ pullRequest.title }}</span>
        <small>{{ pullRequest.effect }}</small>
      </button>
    </div>

    <div class="branches">
      <section v-for="branch in branches" :key="branch.name">
        <h3 class="display title-3">{{ branch.name }}</h3>
        <p class="text-muted-foreground">{{ branch.environment }}</p>
        <div class="berth">
          <Transition name="crate">
            <p :key="branch.image" class="container-face image" :class="branch.paint">{{ branch.image }}</p>
          </Transition>
        </div>
        <div class="notes">
          <p class="font-bold">{{ branch.notesTitle }}</p>
          <ul>
            <li v-for="[pullRequest, count] in branch.notes" :key="pullRequest.title">
              {{ pullRequest.title }}<template v-if="count > 1"> (× {{ count }})</template>
            </li>
          </ul>
        </div>
      </section>
    </div>

    <DemoStatus>
      <Button :disabled="isBusy" @click="merge">Fusionner dans develop</Button>
      <Button variant="outline" :disabled="isBusy || !pending.size" @click="release">Publier depuis main</Button>
      <p class="flex-[1_1_260px]" aria-live="polite">{{ status }}</p>
    </DemoStatus>
  </div>
</template>

<style scoped>
.titles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 34px;
}

.title {
  display: grid;
  gap: 2px;
  align-content: center;
  min-height: 74px;
  padding: 10px 18px;
  background: var(--muted);
  font-weight: 700;
  line-height: 1.3;
  text-align: left;
  transition: background-color 0.3s;
}

.title:hover {
  background: var(--border);
}

.title[aria-pressed='true'] {
  background: var(--primary);
  color: var(--primary-foreground);
}

.title small {
  font-size: 0.92rem;
  font-weight: 500;
}

.branches {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
  margin-top: 34px;
}

.berth {
  position: relative;
  height: 92px;
  margin-top: 14px;
  background: var(--muted);
}

.image {
  position: absolute;
  inset: 0;
  font-stretch: 104%;
  overflow-wrap: anywhere;
}

/* La nouvelle image descend sur la précédente. */
.crate-enter-active {
  z-index: 1;
  transition:
    transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.3s;
}

.crate-leave-active {
  transition: opacity 0.5s;
}

.crate-enter-from {
  opacity: 0;
  transform: translateY(-48px);
}

/* Deux lignes réservées : la hauteur ne bouge pas quand la liste se remplit. */
.notes {
  min-height: 118px;
  margin-top: 3px;
  padding: 14px 18px;
  background: #0b2a3c;
  color: #e8f0f1;
  line-height: 1.6;
}

@media (max-width: 820px) {
  .titles,
  .branches {
    grid-template-columns: minmax(0, 1fr);
  }

  .titles {
    gap: 6px;
  }

  .title {
    min-height: 62px;
  }
}
</style>
