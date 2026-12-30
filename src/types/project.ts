import type { StageDomain } from './stage'

export type ProjectCategory = 'fin-d-etudes' | 'personnel'

export interface Project {
  id: 'track-and-train' | 'raspberry-server' | 'portfolio' | 'wdawt'
  category: ProjectCategory
  title: string
  /** Nom court peint sur le conteneur, et sa peinture. */
  label: string
  paint: StageDomain
  description: string
  status: 'online' | 'building'
  caseStudy?: string
  website?: string
  repository?: string
}

export interface ProjectSection {
  title: string
  body: string[]
}

export interface ProjectFeature {
  name: string
  text: string
}
