import type { StageDomain } from '@/types/stage'
import { nextTick, reactive, readonly } from 'vue'

export interface Door {
  label: string
  paint: StageDomain | 'jaune'
}

/** Durées des animations de PageDoors.vue. */
const CLOSE_MS = 400
const OPEN_MS = 620

const doors = reactive({
  phase: 'idle' as 'idle' | 'closing' | 'opening',
  label: '',
  paint: 'jaune' as Door['paint'],
})

let closing: Promise<void> = Promise.resolve()
let idleTimer = 0
/** Change à chaque fermeture : une ouverture demandée avant devient caduque. */
let ticket = 0

function close(door: Door) {
  ticket++
  clearTimeout(idleTimer)
  Object.assign(doors, door)
  if (doors.phase === 'closing') return
  doors.phase = 'closing'
  closing = new Promise((resolve) => setTimeout(resolve, CLOSE_MS))
}

async function open() {
  if (doors.phase !== 'closing') return
  const current = ticket
  await closing
  // La nouvelle page est dessinée derrière les portes avant qu'elles ne s'ouvrent.
  await nextTick()
  await new Promise(requestAnimationFrame)
  if (current !== ticket) return
  doors.phase = 'opening'
  idleTimer = window.setTimeout(() => (doors.phase = 'idle'), OPEN_MS)
}

/** Les portes de conteneur qui se ferment puis s'ouvrent entre deux pages. */
export function usePageDoors() {
  return { doors: readonly(doors), close, closed: () => closing, open }
}
