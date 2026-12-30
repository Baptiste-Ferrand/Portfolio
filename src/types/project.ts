export interface Project {
  id: 'track-and-train' | 'portfolio' | 'wdwt'
  title: string
  description: string
  status: 'online' | 'building'
  caseStudy?: string
  website?: string
  repository: string
}

export interface ProjectSection {
  title: string
  body: string[]
}

export interface ProjectFeature {
  name: string
  text: string
}
