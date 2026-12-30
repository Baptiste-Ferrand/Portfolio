<script setup lang="ts">
import { computed, ref } from 'vue'
import DemoStatus from '@/components/concepts/DemoStatus.vue'
import { Button } from '@/components/ui/button'

type Result = 'ok' | 'changed'

const tasks = [
  'Le paquet Nginx est installé',
  'Le service est démarré et activé au boot',
  'Les règles de pare-feu sont en place',
  'La ligne « listen 443 ssl; » est présente',
].map((task) => task.replace(/« | »/g, (quote) => quote.replace(' ', '\u00a0')))

const NAIVE_LINE = 'listen 443 ssl;'
const MAX_NAIVE_LINES = 6

/** Pour chaque tâche : le serveur est-il déjà dans l'état attendu ? */
const compliant = ref(tasks.map(() => false))
const results = ref<Result[] | null>(null)
const runs = ref(0)
const hasDrifted = ref(false)

const rows = computed(() =>
  tasks.map((name, index) => {
    const result = results.value?.[index]
    if (result) return { name, label: result, tone: result }
    if (!runs.value) return { name, label: 'à faire', tone: 'todo' }
    return compliant.value[index] ? { name, label: 'ok', tone: 'ok' } : { name, label: 'dérive', tone: 'todo' }
  }),
)

const naiveLines = computed(() => Math.min(runs.value, MAX_NAIVE_LINES))

const status = computed(() => {
  if (!runs.value) return 'Le serveur est vierge. Lancez une première fois.'
  if (hasDrifted.value) return 'Quelqu’un a modifié le serveur. Relancez pour le remettre dans l’état attendu.'
  const changes = results.value?.filter((result) => result === 'changed').length ?? 0
  if (changes === tasks.length) return 'Quatre modifications appliquées. Relancez pour voir la différence.'
  if (changes) return 'Seule la dérive a été corrigée, le reste était déjà conforme.'
  return 'Rien à faire : l’état est déjà conforme. Le script naïf, lui, a encore ajouté une ligne.'
})

function run() {
  results.value = compliant.value.map((isCompliant) => (isCompliant ? 'ok' : 'changed'))
  compliant.value = tasks.map(() => true)
  runs.value++
  hasDrifted.value = false
}

function drift() {
  // Une tâche différente à chaque fois ; jamais la première, le paquet reste installé.
  const target = 1 + (runs.value % (tasks.length - 1))
  compliant.value = tasks.map((_, index) => index !== target)
  results.value = null
  hasDrifted.value = true
}
</script>

<template>
  <div>
    <h2 class="display title-2">Relancez autant de fois que vous voulez</h2>
    <div class="comparison">
      <div>
        <h3 class="display title-3 mb-3.5">Playbook Ansible</h3>
        <ul>
          <li v-for="row in rows" :key="row.name" class="task">
            {{ row.name }}
            <span class="badge" :class="`badge--${row.tone}`">{{ row.label }}</span>
          </li>
        </ul>
      </div>
      <div>
        <h3 class="display title-3 mb-3.5">Script naïf : ajouter une ligne</h3>
        <div class="file">
          <p v-if="!naiveLines">Fichier vide</p>
          <p v-for="line in naiveLines" :key="line" :class="{ 'text-primary': line > 1 }">{{ NAIVE_LINE }}</p>
        </div>
      </div>
    </div>
    <DemoStatus>
      <Button @click="run">{{ runs ? 'Relancer le playbook' : 'Lancer le playbook' }}</Button>
      <Button variant="outline" :disabled="!runs || hasDrifted" @click="drift">
        Dérégler le serveur à la main
      </Button>
      <p class="flex-[1_1_260px]" aria-live="polite">{{ status }}</p>
    </DemoStatus>
  </div>
</template>

<style scoped>
.comparison {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 28px 56px;
  margin-top: 30px;
}

.task {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 104px;
  gap: 16px;
  align-items: center;
  min-height: 52px;
  border-top: 2px solid var(--border);
}

.badge {
  justify-self: end;
  padding: 3px 11px;
  border-radius: 2px;
  font-size: 0.94rem;
  font-weight: 750;
}

.badge--ok {
  background: var(--paint-projet);
  color: #fff;
}

.badge--changed {
  background: var(--primary);
  color: var(--primary-foreground);
}

.badge--todo {
  background: var(--muted);
  color: var(--muted-foreground);
}

.file {
  min-height: 208px;
  padding: 16px 18px;
  background: #0b2a3c;
  color: #e8f0f1;
  font-stretch: 92%;
  line-height: 1.7;
}

@media (max-width: 1080px) {
  .comparison {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
