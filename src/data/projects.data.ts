import type { Project } from '@/types/project'
import { frenchSpacing } from '@/lib/typography'
export const projects: Project[] = frenchSpacing([
  {
    id: 'track-and-train',
    title: 'Track&Train',
    description:
      "Track&Train est une application de mise en relation de coachs et de clients. Elle a pour but le suivi d'entraînements sportifs, de plans alimentaires et bien d'autres fonctionnalités.",
    status: 'online',
    caseStudy: '/projets/track-and-train',
    website: 'https://pre-prod.trackntrain.fr',
    repository: 'https://github.com/orgs/track-train/repositories',
  },
  {
    id: 'portfolio',
    title: 'Portfolio',
    description:
      'Mon portfolio personnel développé à la main avec Vue 3, TypeScript et Shadcn. Ce projet a pour but de présenter mes projets, mon parcours et mes compétences et de découvrir Shadcn.',
    status: 'online',
    repository: 'https://github.com/Baptiste-Ferrand/Portfolio',
  },
  {
    id: 'wdwt',
    title: 'WDWT',
    description:
      'What Do We Take? est une application pour partager la liste de ses compléments alimentaires, ses entraînements, son plan nutritionnel et bien d’autres encore.',
    status: 'building',
    repository: 'https://github.com/orgs/track-train/repositories',
  },
])
