import type { ContentBlock } from '@/types/content'
import type { ProjectFeature } from '@/types/project'
import type { StageDomain } from '@/types/stage'
import { frenchSpacing } from '@/lib/typography'

interface HexagonSide {
  name: string
  text: string
  paint: StageDomain
  items: Array<{ name: string; tool: string }>
}

/** Rédigé à partir des dépôts WDAWT/back et WDAWT/front (décembre 2026). */
export const wdawt: {
  repositories: Array<{ name: string; url: string }>
  features: ProjectFeature[]
  hexagon: {
    inbound: HexagonSide
    domain: { name: string; text: string; layers: Array<{ name: string; text: string }> }
    outbound: HexagonSide
    blocks: ContentBlock[]
  }
  frontend: ContentBlock[]
  practices: ContentBlock[]
  checks: {
    source: string
    rows: Array<{ name: string; backend: string; frontend: string }>
  }
  delivery: ContentBlock[]
} = frenchSpacing({
  repositories: [
    { name: 'le backend', url: 'https://github.com/WDAWT/back' },
    { name: 'le frontend', url: 'https://github.com/WDAWT/front' },
  ],
  features: [
    {
      name: 'Compléments et stock',
      text: 'Chacun note ses doses, ses jours de prise et ses achats. L’application en déduit ce qui reste et la date de rupture.',
    },
    {
      name: 'Rappels d’achat',
      text: 'Une notification une semaine avant la rupture. En option, un e-mail plus tôt et la date dans Apple Calendrier ou Outlook.',
    },
    {
      name: 'Repas et journées',
      text: 'Une recherche parmi les 3 323 aliments de la table Ciqual de l’Anses, puis le total des calories et des nutriments.',
    },
    {
      name: 'Entraînement',
      text: 'Des séances selon six méthodes, du top set au circuit. Une fois validées, elles alimentent des graphiques de progression.',
    },
    {
      name: 'Santé',
      text: 'Poids, sommeil, stress ou fatigue, par jour ou par semaine. Chaque membre choisit de partager ses fiches ou non.',
    },
    {
      name: 'Idées et bugs',
      text: 'Les membres proposent, signalent et votent directement dans l’application.',
    },
  ],
  hexagon: {
    inbound: {
      name: 'Entrées',
      text: 'Ce qui déclenche un cas d’usage',
      paint: 'entreprise',
      items: [
        { name: 'API REST', tool: 'FastAPI' },
        { name: 'Tâches du jour', tool: 'APScheduler' },
        { name: 'Ligne de commande', tool: 'Python' },
      ],
    },
    domain: {
      name: 'Domaine',
      text: 'Du Python pur, sans framework',
      layers: [
        { name: 'Services', text: 'les cas d’usage' },
        { name: 'Modèle', text: 'les règles métier' },
        { name: 'Ports', text: 'les interfaces' },
      ],
    },
    outbound: {
      name: 'Adaptateurs',
      text: 'Ce qui implémente les ports',
      paint: 'service',
      items: [
        { name: 'PostgreSQL', tool: 'SQLAlchemy' },
        { name: 'Stockage S3', tool: 'boto3' },
        { name: 'E-mails', tool: 'SMTP' },
        { name: 'Images', tool: 'Pillow' },
        { name: 'Sécurité', tool: 'Argon2 et JWT' },
      ],
    },
    blocks: [
      [
        {
          term: 'Des ports',
          text: 'le domaine décrit ce dont il a besoin, comme enregistrer un repas ou envoyer un e-mail, sans savoir comment c’est fait.',
        },
        {
          term: 'Une transaction par cas d’usage',
          text: 'avec le modèle Unit of Work, tout est enregistré ensemble, ou rien ne l’est.',
        },
        {
          term: 'Des tests rapides',
          text: 'des versions en mémoire remplacent la base et les services. Les 1 327 tests unitaires passent en une dizaine de secondes.',
        },
        {
          term: 'Une règle vérifiée',
          text: 'import-linter contrôle les dépendances à chaque pull request. Importer FastAPI dans le domaine bloque la fusion.',
        },
      ],
    ],
  },
  frontend: [
    'Le site est une application React 19 en TypeScript strict, construite avec Vite. Il existe en français et en anglais, en clair et en sombre, sur ordinateur et sur téléphone.',
    [
      {
        term: 'openapi-typescript et openapi-fetch',
        text: 'les types viennent de la documentation de l’API. La CI les régénère et échoue s’ils ont changé.',
      },
      {
        term: 'TanStack Query',
        text: 'toutes les données du serveur y vivent, et nulle part ailleurs.',
      },
      {
        term: 'React Router et React Hook Form',
        text: 'une fenêtre ouverte a sa propre adresse, et un formulaire commencé ne se perd pas sans confirmation.',
      },
      {
        term: 'shadcn/ui, Base UI et Tailwind CSS',
        text: 'des composants accessibles, réglés une seule fois sur les maquettes.',
      },
      {
        term: 'Des graphiques en SVG, sans bibliothèque',
        text: 'l’API calcule chaque valeur, le site ne fait que la placer.',
      },
    ],
  ],
  practices: [
    [
      {
        term: 'Branches protégées',
        text: 'develop et main n’acceptent que des pull requests dont tous les contrôles ont réussi.',
      },
      {
        term: 'Conventional Commits',
        text: 'la CI vérifie le titre de chaque pull request, car la version et le changelog en découlent.',
      },
      {
        term: 'Migrations',
        text: 'chaque changement de la base passe par Alembic, et les tests jouent les migrations dans les deux sens.',
      },
      {
        term: 'Dépendances',
        text: 'actions et images d’outils figées par leur empreinte, permissions minimales, et Dependabot qui attend une semaine avant de proposer une version.',
      },
      {
        term: 'Conteneurs',
        text: 'aucun compte root, et un système de fichiers en lecture seule sur le serveur.',
      },
    ],
  ],
  checks: {
    source: 'Nombre de tests relevé dans la CI le 30 décembre 2026.',
    rows: [
      {
        name: 'Qualité',
        backend: 'Ruff, mypy strict et import-linter',
        frontend: 'Prettier, ESLint et TypeScript strict',
      },
      {
        name: 'Tests unitaires',
        backend: '1 327 tests avec pytest. Moins de 80 % du domaine couvert bloque la fusion.',
        frontend: '997 tests avec Vitest',
      },
      {
        name: 'Tests d’intégration',
        backend: '989 tests sur de vrais services : PostgreSQL, stockage S3 et serveur d’e-mails',
        frontend: '337 tests avec Playwright, sur le vrai site et la vraie API',
      },
      {
        name: 'Rendu',
        backend: '',
        frontend: '297 écrans comparés aux maquettes, pixel par pixel',
      },
      {
        name: 'Image Docker',
        backend: 'Construite et démarrée en amd64 et en arm64, puis analysée par Trivy',
        frontend: 'Construite et démarrée en amd64 et en arm64, puis analysée par Trivy',
      },
    ],
  },
  delivery: [
    [
      {
        term: 'develop',
        text: 'chaque fusion publie une image au tag unique, avec la date et le commit. Argo CD Image Updater la repère et la déploie sur mon Raspberry Pi.',
      },
      {
        term: 'main',
        text: 'une fusion calcule la version et publie l’image, puis crée le tag Git et la release GitHub avec son changelog.',
      },
      {
        term: 'Un tag, deux architectures',
        text: 'l’image est construite sur une machine amd64 et sur une machine arm64, puis publiée sous le même nom.',
      },
      {
        term: 'Migrations',
        text: 'un job les applique avant la mise à jour de l’API. S’il échoue, l’ancienne version reste en place.',
      },
    ],
    'Le serveur héberge pour l’instant l’environnement de développement. Les versions publiées depuis main sont prêtes pour la production, qui n’est pas encore déployée.',
  ],
})
