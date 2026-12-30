import type { ContentBlock } from './content'

export type StageDomain = 'ecole' | 'entreprise' | 'projet' | 'service'

export interface Stage {
  id: string
  /** Nom peint sur le conteneur. */
  label: string
  domain: StageDomain
  /** Années de début et de fin : elles donnent la position et la longueur du conteneur. */
  from: number
  to: number
  /** Niveau dans la pile, 0 = posé sur le quai. */
  tier: 0 | 1 | 2
  title: string
  summary: string
  role: string
  place: string
  organisation: string
  period: string
  details: ContentBlock[]
  skills: string[]
}

export interface SkillGroup {
  name: string
  skills: string[]
}
