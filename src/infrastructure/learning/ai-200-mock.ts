import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';

export const ai200MockQuestions: LessonQuiz['questions'] = [
  {
    id: 'mock-c4-revision',
    prompt:
      'Dans Container Apps en mode révisions multiples, une nouvelle révision provoque des erreurs. Une ancienne révision active est saine. Quelle action rétablit immédiatement le service ?',
    options: [
      { id: 'a', label: 'Reconstruire toutes les images' },
      { id: 'b', label: 'Rediriger le trafic vers la révision saine' },
      { id: 'c', label: 'Augmenter le délai des clients' },
    ],
    correctOptionId: 'b',
    explanation:
      'La répartition du trafic permet de revenir à une révision active et saine pendant le diagnostic.',
  },
  {
    id: 'mock-c5-file',
    prompt:
      'Des tâches s’accumulent dans une file et le nombre de réplicas reste fixe. Quel signal KEDA correspond à cette demande ?',
    options: [
      { id: 'a', label: 'Le nombre de messages en attente' },
      { id: 'b', label: 'La taille de l’image' },
      { id: 'c', label: 'Le nombre de tags du registre' },
    ],
    correctOptionId: 'a',
    explanation:
      'Le nombre de messages en attente mesure le travail à traiter et peut déclencher une adaptation des réplicas.',
  },
  {
    id: 'mock-d4-repetition',
    prompt:
      'Un changement Cosmos DB est relu après une interruption. Comment éviter de produire deux fois le même effet métier ?',
    options: [
      { id: 'a', label: 'Créer un nouvel UUID à chaque tentative' },
      { id: 'b', label: 'Désactiver le suivi des changements' },
      { id: 'c', label: 'Utiliser une clé stable et un traitement idempotent' },
    ],
    correctOptionId: 'c',
    explanation:
      'Une clé stable permet de reconnaître un changement déjà traité ; sa répétition ne doit pas ajouter un second effet.',
  },
  {
    id: 'mock-d11-prix',
    prompt:
      'Un prix vient de changer dans la base alors que son ancienne valeur reste en cache. Quelle action prépare une lecture à jour ?',
    options: [
      { id: 'a', label: 'Prolonger le TTL de l’entrée' },
      { id: 'b', label: 'Invalider l’entrée concernée' },
      { id: 'c', label: 'Agrandir le cache' },
    ],
    correctOptionId: 'b',
    explanation:
      'Après invalidation, la lecture suivante peut recharger le prix depuis la source à jour.',
  },
  {
    id: 'mock-i1-interruption',
    prompt:
      'Un traitement Service Bus en mode PeekLock échoue avant tout résultat durable. Comment permettre une nouvelle tentative ?',
    options: [
      { id: 'a', label: 'Acquitter immédiatement avec Complete' },
      { id: 'b', label: 'Supprimer la file' },
      { id: 'c', label: 'Abandonner le message ou laisser expirer son verrou' },
    ],
    correctOptionId: 'c',
    explanation:
      'Abandon ou expiration du verrou permet une remise à disposition selon la politique de livraison. Complete intervient après réussite durable.',
  },
  {
    id: 'mock-i2-evenement',
    prompt:
      'Un consommateur reçoit deux fois le même événement Event Grid. Quelle protection doit-il prévoir ?',
    options: [
      {
        id: 'a',
        label: 'Une déduplication fondée sur l’identifiant de l’événement',
      },
      { id: 'b', label: 'Une hypothèse de livraison unique garantie' },
      { id: 'c', label: 'Un nouveau secret pour chaque livraison' },
    ],
    correctOptionId: 'a',
    explanation:
      'Des livraisons répétées sont possibles ; reconnaître l’identifiant évite de répéter l’effet métier.',
  },
  {
    id: 'mock-s1-secret',
    prompt:
      'Une application Azure utilise un jeton confidentiel renouvelable. Où le conserver pour éviter de le publier avec son code ?',
    options: [
      { id: 'a', label: 'Dans l’image du conteneur' },
      {
        id: 'b',
        label:
          'Dans Key Vault, accessible avec l’identité autorisée de l’application',
      },
      { id: 'c', label: 'Dans les traces de diagnostic' },
    ],
    correctOptionId: 'b',
    explanation:
      'Key Vault sépare le secret du code ; une identité d’application autorisée peut le lire sans secret d’accès intégré à l’image.',
  },
  {
    id: 'mock-s3-trace',
    prompt:
      'Une requête lente traverse une API puis un service de recherche. Comment relier leurs opérations dans les traces ?',
    options: [
      { id: 'a', label: 'Donner les mêmes noms aux fichiers' },
      { id: 'b', label: 'Partager un tag ACR entre les services' },
      { id: 'c', label: 'Propager le contexte de trace entre les services' },
    ],
    correctOptionId: 'c',
    explanation:
      'Le contexte de trace corrèle les opérations d’une même requête et aide à localiser sa latence.',
  },
];
