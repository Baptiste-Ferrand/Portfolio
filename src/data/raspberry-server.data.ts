import type { ContentBlock } from '@/types/content'
import type { StageDomain } from '@/types/stage'
import { frenchSpacing } from '@/lib/typography'

interface Manager {
  tool: string
  approach: string
  text: string
  repository: { name: string; url: string }
  /** Rangées de conteneurs, de haut en bas. */
  layers: Array<{ name: string; paint: StageDomain; items: string[] }>
}

/** Rédigé à partir des dépôts Format-Server et rpi-gitops (décembre 2026). */
export const raspberryServer: {
  board: string
  managers: Manager[]
  sections: Array<{ id: string; title: string; blocks: ContentBlock[] }>
} = frenchSpacing({
  board: 'Raspberry Pi 4',
  managers: [
    {
      tool: 'Argo CD',
      approach: 'GitOps',
      text: 'Déploie mes projets, et les services communs sur lesquels ils s’appuient.',
      repository: { name: 'rpi-gitops', url: 'https://github.com/Baptiste-Ferrand/rpi-gitops' },
      layers: [
        {
          name: 'Mes projets',
          paint: 'projet',
          items: ['Portfolio', 'Track&Train', 'WDAWT', 'Carte interactive', 'Bot Discord'],
        },
        {
          name: 'Services communs',
          paint: 'service',
          items: ['Image Updater', 'Sealed Secrets', 'Prometheus', 'Grafana', 'Loki'],
        },
      ],
    },
    {
      tool: 'Ansible',
      approach: 'Infrastructure as Code',
      text: 'Configure le système, puis installe Kubernetes et Argo CD.',
      repository: { name: 'Format-Server', url: 'https://github.com/Baptiste-Ferrand/Format-Server' },
      layers: [
        { name: 'Kubernetes', paint: 'ecole', items: ['k3s', 'Traefik', 'Argo CD'] },
        { name: 'Système', paint: 'ecole', items: ['Ubuntu', 'SSH par clé', 'Pare-feu nftables'] },
      ],
    },
  ],
  sections: [
    {
      id: 'ansible',
      title: 'Ansible installe le serveur',
      blocks: [
        'Le dépôt Format-Server décrit le Raspberry Pi comme du code. Un seul playbook enchaîne cinq rôles, toujours dans le même ordre :',
        [
          {
            term: 'base',
            text: 'paquets, connexion SSH par clé uniquement, taille des journaux limitée, services inutiles désactivés.',
          },
          {
            term: 'firewall',
            text: 'un pare-feu nftables en IPv4 et en IPv6, dans sa propre table pour ne jamais effacer les règles réseau de k3s.',
          },
          {
            term: 'k3s',
            text: 'une distribution légère de Kubernetes, en version figée, avec Traefik pour le HTTPS et les certificats Let’s Encrypt.',
          },
          {
            term: 'sealed_secrets',
            text: 'la clé qui déchiffre les secrets, posée avant Argo CD. Un Raspberry Pi réinstallé peut ainsi relire tous ceux du dépôt.',
          },
          {
            term: 'argocd',
            text: 'Argo CD, puis une application racine qui pointe vers rpi-gitops. À partir de là, Ansible passe la main.',
          },
        ],
        'Le playbook est idempotent : le relancer ne corrige que ce qui s’est écarté de l’état attendu.',
        'Chaque pull request passe par yamllint, une vérification de syntaxe et ansible-lint. Le déploiement se lance ensuite à la main depuis GitHub Actions, avec un mode simulation qui affiche les changements sans les appliquer.',
      ],
    },
    {
      id: 'argocd',
      title: 'Argo CD suit le dépôt Git',
      blocks: [
        'Dans rpi-gitops, chaque fichier du dossier apps correspond à une application. L’application racine les lit tous et crée le reste : c’est le modèle « app of apps ».',
        'Fusionner sur main, c’est déployer. Argo CD relit le dépôt toutes les 3 minutes environ et ramène le cluster à ce que Git décrit :',
        [
          { term: 'Ajout', text: 'une application présente dans Git est créée sur le serveur.' },
          {
            term: 'Suppression (prune)',
            text: 'une application retirée de Git est supprimée du serveur, sauf ses volumes de données.',
          },
          {
            term: 'Correction (selfHeal)',
            text: 'une modification faite à la main sur le serveur est annulée.',
          },
        ],
        'L’historique Git garde la trace de chaque changement de configuration, et une pull request suffit pour en proposer un.',
      ],
    },
    {
      id: 'versions',
      title: 'Une nouvelle version se déploie seule',
      blocks: [
        'La CI de chaque projet construit une image Docker et la publie sur GitHub Packages. Argo CD Image Updater surveille ces images et met à jour l’application dès qu’une nouvelle version apparaît.',
        'La règle s’adapte au projet :',
        [
          {
            term: 'Portfolio et Track&Train',
            text: 'le tag pre-release est suivi par son digest, l’empreinte exacte de l’image.',
          },
          {
            term: 'WDAWT',
            text: 'chaque fusion sur develop publie un tag unique, avec la date et le commit. Le plus récent est déployé.',
          },
        ],
        'Pour ce portfolio, la nouvelle version doit répondre avant que l’ancienne ne s’arrête : le site reste disponible pendant la mise à jour.',
      ],
    },
    {
      id: 'nouveau-projet',
      title: 'Accueillir un nouveau projet',
      blocks: [
        'Un projet s’ajoute depuis Git, sans se connecter au serveur :',
        [
          'Décrire l’application avec Kustomize : son image, son service et son adresse web.',
          'Ajouter un fichier dans apps, sur le modèle des autres.',
          'Ouvrir une pull request. La CI construit les manifestes et les valide avec les schémas de la version de Kubernetes installée.',
          'Fusionner, une fois le domaine relié au serveur. Argo CD crée l’application et Traefik obtient son certificat HTTPS.',
        ],
        'Quand un projet a plusieurs environnements, ils partagent une base commune et n’ajoutent que leurs différences.',
      ],
    },
    {
      id: 'secrets',
      title: 'Des dépôts publics, des secrets chiffrés',
      blocks: [
        'Les deux dépôts sont publics, et aucun secret n’y figure en clair :',
        [
          { term: 'Ansible Vault', text: 'chiffre les secrets du serveur.' },
          {
            term: 'Sealed Secrets',
            text: 'chiffre ceux des applications. Seul le contrôleur du cluster peut les lire.',
          },
          {
            term: 'La CI',
            text: 'refuse une pull request qui contient un Secret Kubernetes en clair.',
          },
        ],
      ],
    },
    {
      id: 'supervision',
      title: 'Superviser un Raspberry Pi',
      blocks: [
        'Prometheus collecte les métriques, Alloy envoie les journaux de tous les conteneurs à Loki, et Grafana affiche le tout.',
        'L’ensemble est dimensionné pour la carte : mémoire limitée pour chaque application, 15 jours de métriques, 7 jours de journaux pour ménager la carte SD, et composants inutiles désactivés.',
      ],
    },
    {
      id: 'evolution',
      title: 'De Docker Compose à Kubernetes',
      blocks: [
        [
          {
            term: 'Première version, février 2026',
            text: 'Ansible installait Docker Compose, Traefik, la supervision et Watchtower. Chaque projet apportait son propre déploiement.',
          },
          {
            term: 'Deuxième version, décembre 2026',
            text: 'k3s et Argo CD prennent le relais, et Image Updater remplace Watchtower. Ansible ne gère plus que le serveur, tous les projets sont décrits au même endroit.',
          },
        ],
      ],
    },
  ],
})
