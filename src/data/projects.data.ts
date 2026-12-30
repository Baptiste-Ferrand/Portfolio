import type { Project, ProjectCategory } from '@/types/project'
import { frenchSpacing } from '@/lib/typography'

export const projectCategories: Array<{ id: ProjectCategory; title: string }> = [
  { id: 'fin-d-etudes', title: 'Projet de fin d’études' },
  { id: 'personnel', title: 'Projets personnels' },
]

/** Dans l'ordre d'affichage ; c'est aussi l'ordre de chargement du navire de l'accueil. */
export const projects: Project[] = frenchSpacing([
  {
    id: 'track-and-train',
    category: 'fin-d-etudes',
    title: 'Track&Train',
    label: 'Track&Train',
    paint: 'projet',
    description:
      "Track&Train est une application de mise en relation de coachs et de clients. Elle a pour but le suivi d'entraînements sportifs, de plans alimentaires et bien d'autres fonctionnalités.",
    status: 'online',
    caseStudy: '/projets/track-and-train',
    website: 'https://pre-prod.trackntrain.fr',
    repository: 'https://github.com/orgs/track-train/repositories',
  },
  {
    id: 'raspberry-server',
    category: 'personnel',
    title: 'Serveur Raspberry Pi',
    label: 'Raspberry Pi',
    paint: 'entreprise',
    description:
      'Le serveur qui héberge mes projets à la maison, ce portfolio compris. Ansible le configure et y installe Kubernetes, puis Argo CD déploie chaque application et ses nouvelles versions à partir de Git.',
    status: 'online',
    caseStudy: '/projets/serveur-raspberry-pi',
  },
  {
    id: 'wdawt',
    category: 'personnel',
    title: 'WDAWT',
    label: 'WDAWT',
    paint: 'projet',
    description:
      'Une application pour suivre et partager ses compléments alimentaires, ses repas et ses entraînements. Son nom, What Drugs Are We Taking, est une blague. Son API en Python et son site en React se déploient seuls sur mon serveur.',
    status: 'building',
    caseStudy: '/projets/wdawt',
    repository: 'https://github.com/orgs/WDAWT/repositories',
  },
  {
    id: 'portfolio',
    category: 'personnel',
    title: 'Portfolio',
    label: 'Portfolio',
    paint: 'service',
    description:
      'Mon portfolio personnel développé à la main avec Vue 3, TypeScript et Shadcn. Ce projet a pour but de présenter mes projets, mon parcours et mes compétences et de découvrir Shadcn.',
    status: 'online',
    repository: 'https://github.com/Baptiste-Ferrand/Portfolio',
  },
])
