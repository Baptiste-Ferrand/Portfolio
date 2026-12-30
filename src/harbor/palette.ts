import type { StageDomain } from '@/types/stage'

export interface Paint {
  body: string
  label: string
  /** Opacité des nervures de la tôle. */
  ribs: number
}

/** Peintures des conteneurs. Les mêmes valeurs existent en CSS (--paint-*) dans style.css. */
export const PAINTS: Record<StageDomain | 'chantier', Paint> = {
  ecole: { body: '#1F5FAE', label: '#FFFFFF', ribs: 0.17 },
  entreprise: { body: '#CF3920', label: '#FFFFFF', ribs: 0.17 },
  projet: { body: '#12705A', label: '#FFFFFF', ribs: 0.17 },
  service: { body: '#F4F8F8', label: '#0B2A3C', ribs: 0.1 },
  chantier: { body: '#9DB2B8', label: '#0B2A3C', ribs: 0.1 },
}

export const INK = '#0B2A3C'
export const YELLOW = '#FFC21A'
export const RED = '#D63D22'
export const WHITE = '#F3F7F7'
export const STEEL = '#8FA3A9'
export const HULL = '#123B52'
export const LAMP = '#FFD66E'
