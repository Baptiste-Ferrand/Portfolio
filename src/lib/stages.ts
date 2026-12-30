import type { Stage } from '@/types/stage'
import { stages } from '@/data/experience.data'

/** Étape située `offset` rangs plus loin dans la chronologie, en boucle. */
export function stageAfter(id: string, offset: number): Stage {
  const index = stages.findIndex((stage) => stage.id === id)
  return stages[(index + offset + stages.length) % stages.length]!
}

export function stagesUsing(skill: string): Stage[] {
  return stages.filter((stage) => stage.skills.includes(skill))
}
