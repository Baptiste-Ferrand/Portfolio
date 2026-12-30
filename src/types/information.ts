import type { ContentBlock } from './content'

export type ConceptId = 'architecture-hexagonale' | 'watchtower' | 'idempotence'

export interface Concept {
  id: ConceptId
  title: string
  teaser: string
  sections: Array<{ title: string; blocks: ContentBlock[] }>
  sources: Array<{ label: string; url: string }>
}
