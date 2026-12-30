import type { Concept } from '@/types/information'
import { frenchSpacing } from '@/lib/typography'
export const concepts: Concept[] = frenchSpacing([
  {
    id: 'architecture-hexagonale',
    title: 'Architecture hexagonale',
    teaser:
      'Le métier ne dépend pas de la technique ; c’est la technique qui vient s’adapter au métier.',
    sections: [
      {
        title: 'En bref',
        blocks: [
          'L’architecture hexagonale (Ports & Adapters) organise un logiciel en mettant le cœur métier au centre et en isolant tout ce qui est externe (API HTTP, UI, base de données, services tiers, messages, fichiers…). Le principe clé : le métier ne dépend pas de la technique ; c’est la technique qui vient s’adapter au métier.',
        ],
      },
      {
        title: 'Le centre : domaine + cas d’usage',
        blocks: [
          [
            { term: 'Domaine', text: 'règles métier, entités, invariants, logique “pure”.' },
            {
              term: 'Cas d’usage (application services)',
              text: 'orchestrent le métier (ex. “Créer une commande”), et appellent l’extérieur via des abstractions.',
            },
          ],
          'Objectif : pouvoir exécuter et tester ce cœur sans DB, sans serveur web, sans UI.',
        ],
      },
      {
        title: 'Les ports : les interfaces du cœur',
        blocks: [
          'Ce sont les contrats entre le cœur et l’extérieur :',
          [
            {
              term: 'Ports entrants (inbound)',
              text: 'ce que l’extérieur peut demander au système (ex. CreateOrderUseCase).',
            },
            {
              term: 'Ports sortants (outbound)',
              text: 'ce dont le cœur a besoin (ex. OrderRepository, PaymentGateway, EmailSender).',
            },
          ],
          'Ils sont définis du point de vue du métier, pas des frameworks.',
        ],
      },
      {
        title: 'Les adapters : les implémentations côté extérieur',
        blocks: [
          [
            {
              term: 'Adapters entrants',
              text: 'contrôleurs REST, handlers GraphQL, CLI, consumers Kafka… Ils traduisent une requête externe en appel de cas d’usage.',
            },
            {
              term: 'Adapters sortants',
              text: 'implémentations techniques des ports sortants (repo SQL/NoSQL, client HTTP, publisher RabbitMQ, stockage S3…).',
            },
          ],
        ],
      },
      {
        title: 'La règle de dépendance',
        blocks: [
          [
            {
              term: 'Le cœur ne dépend pas des adapters/frameworks',
              text: 'il dépend seulement des ports (interfaces). Les adapters, eux, dépendent du cœur.',
            },
          ],
          'Conséquence : changer de DB, de protocole (REST → messaging), ou de service tiers impacte surtout les adapters, pas la logique métier.',
        ],
      },
      {
        title: 'Avantages principaux',
        blocks: [
          [
            {
              term: 'Meilleure testabilité',
              text: 'le cœur métier est découplé des entrées/sorties (DB, HTTP, services). On peut tester les cas d’usage avec des mocks/fakes sans dépendre d’une infra réelle.',
            },
            {
              term: 'Indépendance des frameworks',
              text: 'Spring/.NET/Nest/Django restent des outils “autour” du système, pas ce qui dicte la structure. On limite l’effet “verrouillage” technologique.',
            },
            {
              term: 'Évolutivité',
              text: 'ajouter une nouvelle entrée (ex. API + CLI) revient souvent à créer un nouvel adapter entrant. Remplacer un service externe (paiement, email) se fait en changeant l’adapter sortant, sans toucher au métier.',
            },
            {
              term: 'Meilleure maintenabilité sur du complexe',
              text: 'les règles métier restent regroupées et cohérentes, au lieu d’être éparpillées dans des contrôleurs, ORM, callbacks, etc.',
            },
          ],
          'Responsabilités plus claires :',
          [
            'métier dans le domaine,',
            'orchestration dans les cas d’usage,',
            'technique/I-O dans les adapters.',
          ],
        ],
      },
      {
        title: 'Inconvénients / coûts',
        blocks: [
          [
            {
              term: 'Plus de “plomberie”',
              text: 'interfaces, ports, DTO, mapping… Sur un petit projet, cela peut sembler trop lourd.',
            },
            {
              term: 'Risque d’over-engineering',
              text: 'si l’app fait surtout du CRUD simple, multiplier les couches apporte peu de valeur.',
            },
            {
              term: 'Discipline et apprentissage',
              text: 'il faut tenir la séparation (dépendances, DTO, transactions, frontières entre couches), sinon l’architecture se dégrade.',
            },
            {
              term: 'Plus de mapping',
              text: 'convertir des objets entre API ↔ application ↔ domaine ↔ persistence est propre, mais coûte du temps et du code.',
            },
            {
              term: 'Mauvaise implémentation possible',
              text: 'si on met du métier dans les adapters ou si le domaine dépend de l’ORM, on garde la complexité sans bénéficier du découplage.',
            },
          ],
        ],
      },
      {
        title: 'Quand l’utiliser (bons cas)',
        blocks: [
          [
            'Métier non trivial (règles riches, workflows, invariants).',
            'Produit amené à durer/évoluer (refactoring, plusieurs équipes, changements techniques probables).',
            'Beaucoup d’intégrations externes (paiement, ERP, email, bus d’événements).',
            'Plusieurs canaux (API, batch, événements, UI, partenaires).',
            'Besoin fort de tests et de livraison rapide (CI/CD, changements fréquents).',
          ],
        ],
      },
      {
        title: 'Quand éviter (ou alléger)',
        blocks: [
          [
            { term: 'POC / MVP très court terme', text: 'priorité à la vitesse.' },
            {
              term: 'Application surtout CRUD',
              text: 'une architecture en couches classique peut suffire.',
            },
            {
              term: 'Petit projet / courte durée de vie',
              text: 'le coût de mise en place peut ne pas être rentable.',
            },
          ],
        ],
      },
      {
        title: 'Mini résumé',
        blocks: [
          'L’hexagonal est surtout un choix pour protéger la logique métier et faciliter tests + évolution. Très pertinent dès que le domaine est important et que le logiciel doit durer, moins utile quand le besoin est simple et rapide.',
        ],
      },
    ],
    sources: [
      { label: 'Jean-Jérôme Lévy', url: 'https://scalastic.io/hexagonal-architecture-domain' },
      {
        label: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Hexagonal_architecture_(software)',
      },
      {
        label: 'Medium',
        url: 'https://medium.com/@faroukymedia/de-la-th%C3%A9orie-%C3%A0-la-pratique-spring-boot-architecture-hexagonale-et-ddd-pour-des-applications-f1110d83bced',
      },
    ],
  },
  {
    id: 'watchtower',
    title: 'Watchtower',
    teaser: 'Mettre à jour automatiquement des conteneurs quand une nouvelle image est disponible.',
    sections: [
      {
        title: 'En bref',
        blocks: [
          'Watchtower est un outil (souvent utilisé avec Docker) qui sert à mettre à jour automatiquement des conteneurs quand une nouvelle image est disponible dans un registre (Docker Hub, GitHub Container Registry, registry privé, etc.). L’objectif est d’éviter de refaire manuellement : pull de l’image → stop du conteneur → recréation du conteneur → relance.',
        ],
      },
      {
        title: 'Son fonctionnement',
        blocks: [
          'Watchtower tourne lui-même dans un conteneur et a accès au Docker Engine via le socket Docker.',
          'Il surveille les conteneurs ciblés (tous, ou seulement ceux avec un label/config spécifique).',
          'À intervalle régulier ou selon config, il :',
          [
            'vérifie si l’image utilisée par un conteneur a une version plus récente dans le registre,',
            'télécharge (pull) la nouvelle image,',
            'arrête le conteneur existant,',
            'recrée et relance le conteneur avec la nouvelle image, en gardant autant que possible la même configuration (ports, volumes, variables d’environnement, réseaux, restart policy).',
          ],
          'Optionnellement, il peut :',
          [
            'nettoyer les anciennes images,',
            'envoyer des notifications (Slack, email, webhook…),',
            'n’update que certains conteneurs et appliquer des stratégies (rolling, délais, etc. selon options).',
          ],
        ],
      },
      {
        title: 'Avantages',
        blocks: [
          [
            {
              term: 'Mises à jour automatisées',
              text: 'les conteneurs se mettent à jour dès qu’une nouvelle image est disponible, ce qui fait gagner beaucoup de temps, notamment sur un serveur perso/VPS avec plusieurs services.',
            },
            {
              term: 'Mise en place simple',
              text: 'pas besoin d’un orchestrateur complet (comme Kubernetes) pour automatiser les renouvellements de conteneurs.',
            },
            {
              term: 'Moins d’oublis',
              text: 'les services restent plus facilement à jour (correctifs de sécurité, bugfix), sans dépendre d’une action manuelle.',
            },
            {
              term: 'Large compatibilité',
              text: 'fonctionne avec de nombreux environnements Docker (docker-compose, conteneurs “standalone”, registres publics ou privés).',
            },
            {
              term: 'Notifications possibles',
              text: 'il est possible d’être informé des mises à jour et redémarrages, ce qui améliore la visibilité sur ce qui change.',
            },
          ],
        ],
      },
      {
        title: 'Inconvénients / risques',
        blocks: [
          [
            {
              term: 'Redémarrage = interruption potentielle',
              text: 'la mise à jour passe par un arrêt puis recréation du conteneur, ce qui peut provoquer une indisponibilité, surtout en l’absence de load balancing ou de haute disponibilité.',
            },
            {
              term: 'Mises à jour non maîtrisées',
              text: 'suivre un tag trop “mobile” (comme latest) peut amener à récupérer une version incompatible et casser un service.',
            },
            {
              term: 'Ce n’est pas un outil de déploiement complet',
              text: 'Watchtower ne gère pas nativement des scénarios avancés comme des migrations de base de données orchestrées, des déploiements canary, un rollback automatique, ou des contrôles de santé sophistiqués.',
            },
            {
              term: 'Enjeu sécurité (Docker socket)',
              text: 'l’accès à /var/run/docker.sock donne un niveau de contrôle très élevé sur l’hôte (proche de droits root). C’est un point à évaluer sérieusement.',
            },
            {
              term: 'Moins adapté aux systèmes critiques',
              text: 'pour une production sensible, un pipeline CI/CD avec déploiement contrôlé est souvent plus sûr et plus prévisible.',
            },
          ],
        ],
      },
      {
        title: 'Pourquoi l’utiliser',
        blocks: [
          [
            {
              term: 'Homelab / auto-hébergement',
              text: 'cas typique pour maintenir à jour des services personnels (Plex, stack arr, monitoring, applications maison).',
            },
            {
              term: 'Services non critiques',
              text: 'adapté lorsque de courtes interruptions sont acceptables.',
            },
            {
              term: 'Besoin de simplicité',
              text: 'utile pour rester à jour sans construire une chaîne de déploiement complète.',
            },
            {
              term: 'Versioning maîtrisé',
              text: 'pertinent lorsqu’une stratégie de tags stables est en place (versions pin, validation avant promotion).',
            },
          ],
        ],
      },
      {
        title: 'Pourquoi éviter (ou limiter l’usage)',
        blocks: [
          [
            {
              term: 'Production critique',
              text: 'exigences fortes de disponibilité, de validation, de conformité, de rollback et de gestion de changements.',
            },
            {
              term: 'Tolérance faible aux redémarrages',
              text: 'si un redémarrage automatique peut avoir un impact important, l’automatisation devient risquée.',
            },
            {
              term: 'Versioning flou',
              text: 'absence de tags fiables, de changelog, ou de garanties de compatibilité entre versions.',
            },
            {
              term: 'Contraintes sécurité strictes',
              text: 'contexte où l’exposition du socket Docker est jugée inacceptable.',
            },
          ],
        ],
      },
    ],
    sources: [
      { label: 'Watchtower Docs', url: 'https://containrrr.dev/watchtower/' },
      { label: 'Watchtower GitHub', url: 'https://github.com/containrrr/watchtower' },
    ],
  },
  {
    id: 'idempotence',
    title: 'Idempotence',
    teaser: 'Une action qui peut être exécutée plusieurs fois sans changer le résultat final.',
    sections: [
      {
        title: 'Idempotence en mathématiques : le principe',
        blocks: [
          'En mathématiques, une opération (ou une fonction) est dite idempotente lorsqu’appliquer cette opération plusieurs fois produit le même résultat que l’appliquer une seule fois.',
          'Formellement, une fonction f est idempotente si :',
          ['f(f(x))=f(x)'],
          'Exemples simples :',
          'La fonction max avec une valeur fixe est idempotente :',
          ['max(max(x,a),a)=max(x,a).'],
          'En algèbre booléenne :',
          ['x∨x=x et x∧x=x (OR et AND sont idempotents).'],
          'En théorie des ensembles : prendre l’union avec le même ensemble ne change rien :',
          ['A∪A=A.'],
          'L’idée générale : une fois que l’on a “atteint” l’état résultant, répéter l’action ne modifie plus rien.',
        ],
      },
      {
        title: 'Idempotence en développement : le rôle et l’intérêt',
        blocks: [
          'En développement, l’idempotence décrit une action (API, script, commande, déploiement) qui peut être exécutée plusieurs fois sans changer le résultat final au-delà de la première exécution.',
          'Deux notions sont souvent confondues, mais utiles à distinguer :',
          [
            { term: 'Idempotent', text: 'répéter l’action ne change pas le résultat final.' },
            {
              term: 'Sans effet secondaire (pureté)',
              text: 'exécuter l’action ne produit aucun effet externe (ce qui n’est généralement pas le cas en déploiement).',
            },
          ],
          'Dans les systèmes distribués et l’automatisation, l’idempotence est précieuse car elle rend les opérations résilientes :',
          [
            'relancer après une panne,',
            'rejouer après un timeout réseau,',
            'appliquer plusieurs fois la même config sur plusieurs machines,',
            'éviter les “doubles effets” (ex. créer deux fois la même ressource).',
          ],
          'Exemple non idempotent :',
          [
            '“Ajouter une ligne dans un fichier” (si c’est fait naïvement) → chaque exécution ajoute une ligne supplémentaire.',
          ],
          'Exemple idempotent :',
          ['“S’assurer que cette ligne est présente” → si elle est déjà là, aucune modification.'],
        ],
      },
      {
        title: 'Idempotence avec Ansible : principe, rôle et puissance côté serveurs',
        blocks: [
          'Ansible est un outil de configuration/déploiement qui mise fortement sur l’idempotence. Le modèle mental n’est pas “exécuter une suite de commandes”, mais plutôt décrire un état attendu (desired state) et laisser l’outil amener la machine vers cet état.',
        ],
      },
      {
        title: 'Comment Ansible applique l’idempotence',
        blocks: [
          'La plupart des modules Ansible sont conçus pour :',
          [
            'Inspecter l’état actuel (ex. le paquet est-il installé ? le service est-il démarré ? la ligne existe-t-elle ?).',
            'Ne changer que si nécessaire.',
            'Renvoyer un statut clair :',
            { term: 'ok', text: 'rien à faire, l’état est déjà conforme,' },
            { term: 'changed', text: 'une modification a été appliquée,' },
            { term: 'failed', text: 'erreur.' },
          ],
          'Exemples typiques d’actions idempotentes dans Ansible :',
          [
            {
              term: 'Paquets',
              text: '“le paquet Nginx doit être installé” → s’il l’est déjà, aucune action.',
            },
            {
              term: 'Services',
              text: '“le service doit être démarré et activé au boot” → rejouer ne redémarre pas inutilement (sauf si un changement l’exige).',
            },
          ],
        ],
      },
      {
        title: 'Pourquoi c’est puissant pour le déploiement serveur',
        blocks: [
          [
            {
              term: 'Relançable sans stress',
              text: 'rejouer un playbook après un échec partiel est possible, car les étapes déjà conformes ne sont pas refaites inutilement.',
            },
            {
              term: 'Cohérence et reproductibilité',
              text: 'plusieurs serveurs peuvent converger vers la même configuration, avec moins d’écarts au fil du temps.',
            },
            {
              term: 'Déploiements plus sûrs',
              text: 'l’automatisation devient plus “déclarative” : l’objectif est l’état final, pas la liste des manipulations.',
            },
            {
              term: 'Meilleure gestion des dérives (configuration drift)',
              text: 'si un serveur est modifié manuellement ou dérive, relancer Ansible le remet dans l’état attendu.',
            },
            {
              term: 'Audit et lisibilité',
              text: 'le playbook décrit clairement ce que le serveur doit être, ce qui est utile pour la maintenance et la transmission.',
            },
          ],
        ],
      },
      {
        title: 'Limites à connaître',
        blocks: [
          'Même si Ansible vise l’idempotence, elle dépend de :',
          [
            'l’usage des bons modules (éviter shell/command quand un module dédié existe),',
            'la qualité des tâches (ex. un template qui change à chaque run à cause d’un timestamp casse l’idempotence),',
            'certains domaines intrinsèquement “non idempotents” (actions qui produisent volontairement un nouvel événement à chaque exécution : rotation, génération aléatoire, append de logs, etc.).',
          ],
        ],
      },
    ],
    sources: [
      { label: 'Idempotence - Wikipedia', url: 'https://fr.wikipedia.org/wiki/Idempotence' },
      {
        label: 'Microlinux - Ansible',
        url: 'https://blog.microlinux.fr/formation-ansible-08-idempotence/',
      },
    ],
  },
])
