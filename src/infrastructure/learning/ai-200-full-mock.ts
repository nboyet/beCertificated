import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';

export const ai200FullMockQuestions: readonly (LessonQuiz['questions'][number] & {
  readonly objectiveId: string;
})[] = [
  {
    id: 'full-c1-release',
    objectiveId: 'C1',
    prompt:
      'Une équipe doit redéployer dans trois mois exactement les octets d’une image validée aujourd’hui. Plusieurs pipelines réutilisent les étiquettes. Quelle référence enregistrer avec la livraison ?',
    options: [
      {
        id: 'a',
        label:
          'Le dépôt et son étiquette latest, résolue au prochain déploiement',
      },
      {
        id: 'b',
        label:
          'Le dépôt et le digest de l’image, en conservant cette image dans ACR',
      },
      {
        id: 'c',
        label: 'Le nom du registre et la date du prochain déploiement',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Le digest identifie un contenu précis. Il faut aussi conserver ce contenu : une référence ne restaure pas une image supprimée.',
  },
  {
    id: 'full-c2-context',
    objectiveId: 'C2',
    prompt:
      'Un développeur lance une construction ACR Tasks depuis un dossier contenant le Dockerfile, les sources et un fichier de secrets local. Comment transmettre les sources utiles sans envoyer ce secret au constructeur distant ?',
    options: [
      {
        id: 'a',
        label:
          'Exclure le fichier du contexte avec .dockerignore avant la construction',
      },
      {
        id: 'b',
        label:
          'Supprimer le secret dans la dernière instruction RUN du Dockerfile',
      },
      {
        id: 'c',
        label:
          'Éviter de mentionner le secret dans la commande de construction',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'ACR Tasks reçoit le contexte de construction. .dockerignore permet d’en exclure le secret avant son transfert ; une suppression dans une couche arrive trop tard.',
  },
  {
    id: 'full-c3-private-image',
    objectiveId: 'C3',
    prompt:
      'Une application App Service doit tirer une image d’un ACR privé autorisé par rôles Azure RBAC. Aucun mot de passe de registre ne doit être stocké dans ses paramètres. Quelle configuration choisir ?',
    options: [
      {
        id: 'a',
        label:
          'Configurer le tirage par identité managée et lui accorder AcrPull sur le registre',
      },
      {
        id: 'b',
        label:
          'Donner le rôle Reader à l’identité de l’application sur le registre',
      },
      {
        id: 'c',
        label:
          'Activer uniquement l’identité managée sans accorder de droit sur le registre',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Dans ce mode RBAC, AcrPull autorise le tirage. App Service doit utiliser cette identité pour accéder au registre ; Reader seul ne donne pas accès aux images.',
  },
  {
    id: 'full-c4-canary',
    objectiveId: 'C4',
    prompt:
      'Une API Container Apps doit tester une version sur 10 % des requêtes tout en gardant 90 % sur la version stable. Les deux versions doivent rester actives. Quelle approche correspond à ce besoin ?',
    options: [
      {
        id: 'a',
        label:
          'Utiliser une seule révision et augmenter son nombre maximal de réplicas',
      },
      {
        id: 'b',
        label: 'Remplacer le tag de l’image sans créer de nouvelle révision',
      },
      {
        id: 'c',
        label:
          'Utiliser plusieurs révisions actives et répartir le trafic 10/90',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Le mode révisions multiples permet de répartir le trafic entre versions actives. Les réplicas d’une même révision exécutent la même version.',
  },
  {
    id: 'full-c5-zero',
    objectiveId: 'C5',
    prompt:
      'Un travailleur Container Apps peut descendre à zéro réplica. Il traite uniquement une file externe. Quel réglage permet de le réveiller lorsqu’un travail arrive ?',
    options: [
      {
        id: 'a',
        label:
          'Une règle CPU, puisque le processeur du travailleur voit les messages entrants',
      },
      {
        id: 'b',
        label:
          'Une règle de mise à l’échelle de file avec authentification vers cette file',
      },
      {
        id: 'c',
        label: 'Une sonde de disponibilité sans règle de mise à l’échelle',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Une règle de file peut observer le travail externe même sans réplica actif. À zéro, aucun processeur de travailleur ne peut fournir un signal CPU.',
  },
  {
    id: 'full-c6-selector',
    objectiveId: 'C6',
    prompt:
      'Sur AKS, des pods sont Ready avec le label app: recherche-v2. Le Service utilise encore le sélecteur app: recherche-v1 et ne trouve aucun point de terminaison. Quelle correction cible la cause ?',
    options: [
      {
        id: 'a',
        label: 'Augmenter le nombre de réplicas des pods recherche-v2',
      },
      { id: 'b', label: 'Changer uniquement le port exposé par le Service' },
      {
        id: 'c',
        label:
          'Aligner le sélecteur du Service sur les labels des pods attendus',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Le Service découvre ses pods grâce au sélecteur. Plus de pods ou un autre port ne corrige pas une sélection vide.',
  },
  {
    id: 'full-c7-readiness',
    objectiveId: 'C7',
    prompt:
      'Après un déploiement AKS, les requêtes échouent pendant le chargement du modèle. Le processus est vivant mais ne peut pas encore servir. Quelle mesure évite de lui envoyer du trafic trop tôt ?',
    options: [
      {
        id: 'a',
        label: 'Une sonde de liveness qui réussit dès que le processus existe',
      },
      {
        id: 'b',
        label:
          'Un nombre de réplicas plus élevé sans vérifier leur disponibilité',
      },
      {
        id: 'c',
        label:
          'Une sonde de readiness qui réussit seulement lorsque le service peut répondre',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'La readiness détermine si un pod reçoit du trafic via le Service. Un processus vivant peut encore être en initialisation.',
  },
  {
    id: 'full-c1-retention',
    objectiveId: 'C1',
    prompt:
      'Une politique de nettoyage ACR va supprimer des images anciennes. Une version de production doit rester disponible pour un retour arrière. Quelle vérification effectuer avant suppression ?',
    options: [
      {
        id: 'a',
        label:
          'Identifier les digests utilisés ou réservés au retour arrière et les préserver',
      },
      {
        id: 'b',
        label:
          'Vérifier seulement que chaque image possède encore une étiquette',
      },
      {
        id: 'c',
        label:
          'Vérifier seulement que les conteneurs actuellement démarrés fonctionnent',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Un retour arrière ou un nouveau réplica peut devoir tirer l’ancienne image. Les conteneurs déjà démarrés ne prouvent pas que cette image restera disponible.',
  },
  {
    id: 'full-c4-state',
    objectiveId: 'C4',
    prompt:
      'Une nouvelle révision Container Apps a écrit des données dans un format incompatible avec l’ancienne. Renvoyer tout le trafic vers l’ancienne suffit-il à garantir un retour fonctionnel ?',
    options: [
      {
        id: 'a',
        label:
          'Non, il faut aussi traiter la compatibilité ou la restauration des données',
      },
      {
        id: 'b',
        label: 'Oui, la répartition du trafic restaure automatiquement la base',
      },
      {
        id: 'c',
        label:
          'Oui, chaque révision reçoit automatiquement sa propre copie de la base',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Le routage change la version qui sert les requêtes, pas les données externes déjà modifiées. Leur évolution doit être prévue séparément.',
  },
  {
    id: 'full-c6-secret',
    objectiveId: 'C6',
    prompt:
      'Un manifeste Deployment AKS doit fournir un jeton déjà stocké dans un Secret Kubernetes autorisé. Quelle déclaration évite de recopier sa valeur en clair dans le Deployment ?',
    options: [
      {
        id: 'a',
        label:
          'Une variable utilisant valueFrom.secretKeyRef vers la clé du Secret',
      },
      {
        id: 'b',
        label:
          'Une variable value contenant la valeur du jeton encodée en base64',
      },
      {
        id: 'c',
        label:
          'Une annotation contenant le jeton pour que le conteneur la retrouve',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'secretKeyRef référence la donnée sans la dupliquer dans le Deployment. Le Secret nécessite toujours des contrôles d’accès ; base64 ne chiffre pas un secret.',
  },
  {
    id: 'full-d1-pagination',
    objectiveId: 'D1',
    prompt:
      'Une requête Cosmos DB via SDK retourne une première page et un jeton de continuation. L’interface doit permettre de consulter tous les résultats. Quelle suite adopter ?',
    options: [
      {
        id: 'a',
        label: 'Présenter la première page comme le résultat complet',
      },
      {
        id: 'b',
        label: 'Relancer toujours la même requête depuis sa première page',
      },
      {
        id: 'c',
        label:
          'Demander les pages suivantes avec le mécanisme de continuation du SDK',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Une page ne garantit pas que tous les éléments ont été lus. Le jeton ou l’itérateur du SDK permet de poursuivre sans recommencer au début.',
  },
  {
    id: 'full-d2-indexing',
    objectiveId: 'D2',
    prompt:
      'Un conteneur Cosmos DB indexe automatiquement un volumineux champ de texte jamais utilisé pour filtrer ni trier. Les écritures consomment trop de RU. Quelle modification tester sans retirer les index utiles aux autres requêtes ?',
    options: [
      {
        id: 'a',
        label:
          'Exclure ce champ de la politique d’indexation puis mesurer les RU et les requêtes concernées',
      },
      {
        id: 'b',
        label:
          'Indexer davantage de chemins pour réduire systématiquement le coût des écritures',
      },
      {
        id: 'c',
        label:
          'Désactiver toute indexation en supposant que les autres requêtes garderont leur coût actuel',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Maintenir des index consomme des RU lors des écritures. Exclure un chemin inutile peut réduire ce coût, mais il faut vérifier les requêtes réelles avant de modifier la politique.',
  },
  {
    id: 'full-d3-model-change',
    objectiveId: 'D3',
    prompt:
      'Un moteur de recherche Cosmos DB remplace son modèle d’embeddings par un modèle d’une autre dimension. Comment conserver une comparaison vectorielle cohérente ?',
    options: [
      {
        id: 'a',
        label:
          'Ajouter des zéros aux nouveaux vecteurs et les comparer directement aux anciens',
      },
      {
        id: 'b',
        label:
          'Conserver les anciens vecteurs des documents et modifier uniquement ceux des requêtes',
      },
      {
        id: 'c',
        label:
          'Préparer le schéma et l’index adaptés, puis recalculer documents et requêtes avec le nouveau modèle',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Documents et requêtes doivent appartenir au même espace vectoriel. Un changement de modèle nécessite une migration cohérente, pas seulement un ajustement de longueur.',
  },
  {
    id: 'full-d4-checkpoint',
    objectiveId: 'D4',
    prompt:
      'Un processeur de change feed Cosmos DB échoue lors de l’écriture d’un index de recherche. Il n’a pas fini le lot reçu. Quelle stratégie évite de déclarer ce lot traité alors que sa sortie manque ?',
    options: [
      {
        id: 'a',
        label:
          'Intercepter l’erreur et retourner une réussite pour avancer le point de contrôle',
      },
      {
        id: 'b',
        label:
          'Ignorer la sortie manquante puisque le document source existe encore',
      },
      {
        id: 'c',
        label:
          'Signaler l’échec du lot et rendre ses écritures rejouables sans doublon',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Signaler l’échec permet la reprise du lot. Comme une partie de la sortie peut déjà exister, ses écritures doivent supporter une nouvelle exécution.',
  },
  {
    id: 'full-d5-parameters',
    objectiveId: 'D5',
    prompt:
      'Une API Node.js recherche dans PostgreSQL un document dont le titre vient d’un formulaire. Un titre peut contenir une apostrophe. Quelle exécution préserve cette valeur et la sécurité SQL ?',
    options: [
      {
        id: 'a',
        label: 'Concaténer le titre entre apostrophes dans la requête',
      },
      {
        id: 'b',
        label:
          'Utiliser un paramètre $1 et transmettre le titre séparément au client PostgreSQL',
      },
      { id: 'c', label: 'Retirer toutes les apostrophes avant de concaténer' },
    ],
    correctOptionId: 'b',
    explanation:
      'Le paramétrage sépare la commande SQL de la donnée. Il conserve le titre et évite de traiter son contenu comme du SQL.',
  },
  {
    id: 'full-d6-composite-index',
    objectiveId: 'D6',
    prompt:
      'Une grande table PostgreSQL est souvent filtrée par égalité sur organisation_id et langue. Les plans montrent des parcours complets coûteux. Quel candidat tester pour ce filtre récurrent ?',
    options: [
      {
        id: 'a',
        label:
          'Un index vectoriel sur le texte du document, sans modifier la requête',
      },
      {
        id: 'b',
        label: 'Un index B-tree sur une colonne jamais utilisée par ce filtre',
      },
      {
        id: 'c',
        label:
          'Un index B-tree composé sur organisation_id et langue, évalué avec les plans réels',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Un index composé peut servir les prédicats observés. Son intérêt dépend des données et du plan ; les autres colonnes proposées ne répondent pas à ce filtre.',
  },
  {
    id: 'full-d7-recall',
    objectiveId: 'D7',
    prompt:
      'Après ajout d’un index HNSW pgvector, la recherche accélère mais manque des voisins pertinents par rapport à une recherche exacte de référence. Quelle démarche évalue correctement le compromis ?',
    options: [
      { id: 'a', label: 'Mesurer uniquement la latence moyenne de l’index' },
      {
        id: 'b',
        label:
          'Comparer rappel et latence sur des requêtes représentatives puis ajuster les paramètres de recherche',
      },
      {
        id: 'c',
        label:
          'Considérer tout résultat de l’index comme la liste exacte des plus proches voisins',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'HNSW est approximatif. Une référence exacte permet de mesurer les voisins manqués tandis que la latence révèle le coût des réglages.',
  },
  {
    id: 'full-d8-capacity',
    objectiveId: 'D8',
    prompt:
      'Un serveur PostgreSQL hébergeant des vecteurs devient lent quand le jeu de données dépasse la mémoire. Les mesures montrent beaucoup de lectures disque et peu de CPU. Quelle analyse prioriser ?',
    options: [
      {
        id: 'a',
        label: 'Augmenter uniquement le nombre maximal de connexions',
      },
      {
        id: 'b',
        label:
          'Évaluer mémoire, taille des index et capacité d’entrées-sorties sur la charge réelle',
      },
      {
        id: 'c',
        label:
          'Augmenter uniquement les ressources CPU sans examiner les entrées-sorties',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Les attentes observées portent sur les données et les index lus sur disque. Plus de connexions ou de CPU ne résout pas nécessairement ce goulot.',
  },
  {
    id: 'full-d9-tenant',
    objectiveId: 'D9',
    prompt:
      'Un assistant RAG PostgreSQL sert plusieurs organisations. Les cinq voisins les plus proches, toutes organisations confondues, peuvent être confidentiels. Quelle récupération respecte la frontière métier ?',
    options: [
      {
        id: 'a',
        label:
          'Appliquer le filtre d’organisation autorisée lors de la récupération des passages',
      },
      {
        id: 'b',
        label:
          'Envoyer tous les voisins au modèle puis lui demander de cacher les passages interdits',
      },
      {
        id: 'c',
        label:
          'Utiliser uniquement la distance vectorielle comme preuve d’autorisation',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'L’autorisation doit borner les documents récupérés avant leur transmission au modèle. La similarité ne vérifie pas les droits du demandeur.',
  },
  {
    id: 'full-d10-pool-budget',
    objectiveId: 'D10',
    prompt:
      'Une API passe de 2 à 20 instances, chacune avec un pool de 15 connexions PostgreSQL. Le serveur accepte 200 connexions dont certaines sont réservées aux autres services. Que revoir ?',
    options: [
      { id: 'a', label: 'Conserver 15 car chaque pool est inférieur à 200' },
      {
        id: 'b',
        label:
          'Dimensionner le total des pools selon les 20 instances et le budget partagé du serveur',
      },
      {
        id: 'c',
        label:
          'Ouvrir une connexion supplémentaire pour chaque requête en attente',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Les pools peuvent demander 20 × 15, soit 300 connexions. La limite s’évalue globalement, en gardant de la place pour les autres usages.',
  },
  {
    id: 'full-d11-stampede',
    objectiveId: 'D11',
    prompt:
      'Une entrée populaire Azure Managed Redis expire. Cent requêtes simultanées tentent alors de recalculer la même valeur coûteuse depuis la base. Quelle protection cible cette surcharge ?',
    options: [
      {
        id: 'a',
        label: 'Réduire encore le TTL afin de recalculer plus souvent',
      },
      {
        id: 'b',
        label:
          'Coordonner un remplissage unique par clé avec une attente bornée pour les autres demandes',
      },
      { id: 'c', label: 'Supprimer les délais d’attente des appels à la base' },
    ],
    correctOptionId: 'b',
    explanation:
      'La coordination des recalculs limite les lectures concurrentes à l’expiration. Elle doit rester bornée pour permettre la reprise si le calculateur échoue.',
  },
  {
    id: 'full-d12-vector-schema',
    objectiveId: 'D12',
    prompt:
      'Un index vectoriel Redis attend 1 536 valeurs FLOAT32. Une nouvelle application lui envoie le tableau sous forme de chaîne JSON alors que le client utilisé attend des octets binaires. Que corriger ?',
    options: [
      {
        id: 'a',
        label:
          'Encoder le vecteur selon le format binaire, le type et la dimension attendus par l’index et le client',
      },
      {
        id: 'b',
        label:
          'Augmenter le nombre de voisins demandés sans changer l’encodage',
      },
      {
        id: 'c',
        label:
          'Allonger le TTL du document pour que Redis convertisse la chaîne',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Le vecteur doit respecter le contrat d’encodage de l’index et du client. Le nombre de voisins et le TTL ne convertissent pas un JSON en vecteur binaire.',
  },
  {
    id: 'full-i1-subscriptions',
    objectiveId: 'I1',
    prompt:
      'Chaque demande acceptée doit être traitée une fois par le service de facturation et aussi par le service d’audit, indépendamment de leur vitesse. Quel modèle Service Bus choisir ?',
    options: [
      {
        id: 'a',
        label:
          'Un topic avec une souscription distincte pour chaque service et des traitements idempotents',
      },
      {
        id: 'b',
        label:
          'Une seule file dont facturation et audit sont consommateurs concurrents',
      },
      {
        id: 'c',
        label:
          'Une seule souscription partagée dont chaque message est acquitté par le premier service disponible',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Chaque souscription reçoit sa copie du message. Une file partagée répartit les messages entre consommateurs ; les répétitions restent à gérer dans chaque traitement.',
  },
  {
    id: 'full-i2-filter',
    objectiveId: 'I2',
    prompt:
      'Un abonnement Event Grid doit déclencher l’indexation uniquement lors de la création de blobs sous le préfixe documents/. Quelle configuration évite de livrer les autres événements au gestionnaire ?',
    options: [
      {
        id: 'a',
        label:
          'Configurer les filtres de type d’événement et de sujet sur l’abonnement',
      },
      {
        id: 'b',
        label:
          'Filtrer uniquement les journaux du gestionnaire après traitement',
      },
      {
        id: 'c',
        label: 'Allonger le délai de nouvelle tentative de l’abonnement',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Les filtres d’abonnement sélectionnent les événements à livrer selon leur type et leur sujet. Les journaux et délais ne réalisent pas cette sélection.',
  },
  {
    id: 'full-i3-http-async',
    objectiveId: 'I3',
    prompt:
      'Une Function HTTP reçoit une demande dont le traitement dure plusieurs minutes. Le client doit recevoir rapidement un accusé d’acceptation sans perdre le travail. Quelle conception choisir ?',
    options: [
      {
        id: 'a',
        label:
          'Démarrer une promesse en arrière-plan et répondre avant tout enregistrement durable',
      },
      {
        id: 'b',
        label: 'Répondre 200 avant de tenter l’envoi de la demande à la file',
      },
      {
        id: 'c',
        label:
          'Enregistrer durablement la demande dans une file puis répondre 202 avec un identifiant de suivi',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'L’accusé d’acceptation suit l’enregistrement durable. Un travail simplement lancé en mémoire peut disparaître lorsque l’exécution HTTP se termine.',
  },
  {
    id: 'full-i4-settings',
    objectiveId: 'I4',
    prompt:
      'Une fonction fonctionne localement mais son déclencheur ne démarre pas après publication. Le nom de connexion référencé existe uniquement dans local.settings.json. Quelle première correction effectuer ?',
    options: [
      {
        id: 'a',
        label:
          'Configurer le paramètre ou la connexion par identité attendue dans la Function App Azure',
      },
      {
        id: 'b',
        label: 'Changer le code métier pour ignorer l’absence de connexion',
      },
      {
        id: 'c',
        label:
          'Répéter la publication du même paquet en supposant que le fichier local sera appliqué',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Les réglages locaux ne constituent pas automatiquement la configuration Azure. Le déclencheur doit trouver la connexion correctement configurée dans son environnement.',
  },
  {
    id: 'full-i1-dead-letter',
    objectiveId: 'I1',
    prompt:
      'Un message Service Bus contient un format irrécupérable. Les nouvelles tentatives ne peuvent pas le rendre valide. Quelle action permet son diagnostic sans le traiter comme une réussite ?',
    options: [
      {
        id: 'a',
        label:
          'Appeler Complete puis conserver uniquement une trace non durable',
      },
      {
        id: 'b',
        label: 'Abandonner indéfiniment le message sans conserver de raison',
      },
      {
        id: 'c',
        label:
          'Envoyer le message en file de lettres mortes avec une raison exploitable',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'La file de lettres mortes isole le message avec des informations de diagnostic. Son inspection et son éventuel retraitement restent à organiser.',
  },
  {
    id: 'full-i1-lock-duration',
    objectiveId: 'I1',
    prompt:
      'Un traitement Service Bus PeekLock peut dépasser la durée initiale du verrou. Le travail métier ne doit pas être exécuté en parallèle à cause d’une expiration évitable. Quelle configuration prévoir ?',
    options: [
      {
        id: 'a',
        label: 'Appeler Complete dès la réception puis effectuer le travail',
      },
      {
        id: 'b',
        label:
          'Passer en ReceiveAndDelete pour récupérer automatiquement les traitements interrompus',
      },
      {
        id: 'c',
        label:
          'Renouveler le verrou pendant le traitement dans les limites prévues et garder le traitement idempotent',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Le renouvellement limite les expirations durant un traitement long. Il ne supprime pas toute possibilité de répétition, d’où la nécessité de l’idempotence.',
  },
  {
    id: 'full-i2-durable-acceptance',
    objectiveId: 'I2',
    prompt:
      'Un webhook Event Grid doit traiter un événement après un appel lent. Il répond succès avant de conserver l’événement, puis son processus s’arrête. Comment rendre l’acceptation fiable ?',
    options: [
      {
        id: 'a',
        label:
          'Conserver durablement l’événement ou terminer son effet avant l’accusé de succès',
      },
      {
        id: 'b',
        label: 'Répondre encore plus vite pour réduire le risque d’arrêt',
      },
      {
        id: 'c',
        label:
          'Compter sur une nouvelle livraison systématique même après un succès reçu',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Après une livraison reconnue comme réussie, il ne faut pas compter sur un nouvel envoi pour récupérer un travail perdu en mémoire.',
  },
  {
    id: 'full-i3-binding-identity',
    objectiveId: 'I3',
    prompt:
      'Une Function déclenchée par une file doit écrire dans Blob Storage via une liaison de sortie. L’équipe souhaite supprimer les clés de compte. Que faut-il préparer au-delà du nom de la liaison ?',
    options: [
      {
        id: 'a',
        label:
          'Une extension compatible, une connexion par identité et les droits de données nécessaires à l’écriture',
      },
      {
        id: 'b',
        label:
          'Uniquement un chemin de blob valide, qui accorde automatiquement les droits',
      },
      { id: 'c', label: 'Uniquement le rôle Reader sur l’abonnement Azure' },
    ],
    correctOptionId: 'a',
    explanation:
      'La liaison ne contourne pas l’authentification ni l’autorisation. La configuration par identité doit être prise en charge et autorisée sur les données cibles.',
  },
  {
    id: 'full-i4-smoke',
    objectiveId: 'I4',
    prompt:
      'La publication d’une Function App réussit, mais les messages ne produisent aucune sortie. Quelle vérification établit le mieux que le déploiement est opérationnel ?',
    options: [
      {
        id: 'a',
        label:
          'Vérifier uniquement que la commande de publication retourne zéro',
      },
      {
        id: 'b',
        label:
          'Envoyer une entrée de test contrôlée et vérifier déclenchement, diagnostics et sortie attendue',
      },
      {
        id: 'c',
        label:
          'Vérifier uniquement que les fichiers de code apparaissent dans le paquet',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'La publication du paquet ne prouve pas les connexions, autorisations et effets réels. Une entrée contrôlée vérifie le chemin exécuté sans se limiter au transfert des fichiers.',
  },
  {
    id: 'full-s1-version',
    objectiveId: 'S1',
    prompt:
      'Une application lit un secret Key Vault avec une URL contenant une version précise. Une rotation crée une nouvelle version, mais l’application continue d’utiliser l’ancienne. Quelle explication convient ?',
    options: [
      {
        id: 'a',
        label:
          'Une nouvelle version remplace forcément la valeur de toutes les anciennes URLs',
      },
      {
        id: 'b',
        label:
          'La rotation retire automatiquement les droits de l’identité managée',
      },
      {
        id: 'c',
        label:
          'La référence versionnée reste attachée à cette version ; son changement doit être planifié',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Une référence versionnée fixe une version. Adopter une autre version exige une stratégie explicite de mise à jour ou de résolution et de rafraîchissement.',
  },
  {
    id: 'full-s2-validation',
    objectiveId: 'S2',
    prompt:
      'Azure App Configuration fournit le nombre maximal de passages RAG sous forme de chaîne. Une modification remplace 5 par beaucoup. Comment éviter de casser le service lors du rafraîchissement ?',
    options: [
      {
        id: 'a',
        label: 'Passer la chaîne telle quelle au moteur de recherche',
      },
      {
        id: 'b',
        label:
          'Valider le type et les bornes, signaler l’erreur et conserver la dernière configuration valide',
      },
      {
        id: 'c',
        label:
          'Convertir toute valeur invalide en zéro sans signaler de problème',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Une configuration externe reste une entrée à valider. Préserver une valeur connue et valide évite d’appliquer une modification incohérente sans masquer l’erreur.',
  },
  {
    id: 'full-s3-sampling',
    objectiveId: 'S3',
    prompt:
      'Un client signale une requête en erreur mais aucune trace correspondante n’apparaît. L’export OpenTelemetry utilise un échantillonnage. Quelle conclusion est justifiée ?',
    options: [
      {
        id: 'a',
        label: 'La requête n’a jamais atteint aucun composant de l’application',
      },
      {
        id: 'b',
        label:
          'L’absence de trace ne prouve pas l’absence de requête ; examiner aussi échantillonnage et export',
      },
      {
        id: 'c',
        label:
          'Toute erreur contourne nécessairement l’échantillonnage configuré',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'La collecte peut ne retenir qu’une partie des traces, et l’export peut aussi échouer. Les métriques et journaux disponibles peuvent compléter le diagnostic.',
  },
  {
    id: 'full-s4-percentile',
    objectiveId: 'S4',
    prompt:
      'Une requête KQL calcule percentile(DurationMs, 95) par tranche de cinq minutes. Une tranche retourne 800 ms. Comment interpréter ce résultat ?',
    options: [
      {
        id: 'a',
        label: 'Toutes les requêtes de la tranche durent exactement 800 ms',
      },
      {
        id: 'b',
        label:
          'Le 95e percentile des durées observées dans cette tranche est estimé à 800 ms',
      },
      {
        id: 'c',
        label: 'Le service a traité 800 requêtes dans 95 % des tranches',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Le percentile décrit la distribution des durées observées. Il ne mesure ni le volume de requêtes ni une durée identique pour toutes les requêtes.',
  },
  {
    id: 'full-s1-denied',
    objectiveId: 'S1',
    prompt:
      'Une application obtient un jeton avec son identité managée mais Key Vault refuse la lecture d’un secret. Le coffre utilise Azure RBAC. Quelle vérification distingue authentification et autorisation ?',
    options: [
      {
        id: 'a',
        label:
          'Vérifier le rôle de données de cette identité sur le coffre et les restrictions réseau applicables',
      },
      {
        id: 'b',
        label:
          'Remplacer le secret par une variable publique pour contourner le refus',
      },
      {
        id: 'c',
        label:
          'Considérer que tout jeton valide donne accès à tous les secrets du coffre',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Un jeton identifie l’appelant sans lui attribuer tous les droits. Les autorisations de données et les règles réseau peuvent empêcher une lecture authentifiée.',
  },
  {
    id: 'full-s2-refresh',
    objectiveId: 'S2',
    prompt:
      'Deux instances d’une API chargent leurs paramètres depuis App Configuration et les gardent en mémoire. Après une modification, une instance montre encore l’ancienne valeur. Que prévoir ?',
    options: [
      {
        id: 'a',
        label:
          'Supposer que modifier le magasin réécrit immédiatement la mémoire de tous les processus',
      },
      {
        id: 'b',
        label:
          'Déplacer tous les paramètres dans Key Vault pour obtenir une diffusion instantanée',
      },
      {
        id: 'c',
        label:
          'Une politique de rafraîchissement par instance et la prise en compte d’une propagation non simultanée',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Chaque processus doit récupérer la configuration selon sa politique de rafraîchissement. Le magasin central ne garantit pas une application simultanée dans les mémoires locales.',
  },
  {
    id: 'full-s3-sensitive',
    objectiveId: 'S3',
    prompt:
      'L’équipe veut diagnostiquer les appels à un modèle sans exposer les prompts confidentiels dans les spans OpenTelemetry. Quels attributs privilégier ?',
    options: [
      {
        id: 'a',
        label:
          'Le prompt complet et le jeton d’accès pour reproduire exactement chaque appel',
      },
      {
        id: 'b',
        label:
          'Des identifiants de corrélation et des mesures non sensibles comme durée et statut',
      },
      {
        id: 'c',
        label:
          'Le secret Key Vault encodé en base64 pour identifier le compte utilisé',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Durée, statut et corrélation aident au diagnostic sans journaliser le contenu confidentiel ni les secrets. Base64 ne protège pas une information sensible.',
  },
  {
    id: 'full-s4-correlation',
    objectiveId: 'S4',
    prompt:
      'Dans Application Insights, une requête API lente et plusieurs dépendances partagent OperationId. Une analyse KQL doit retrouver les dépendances de l’ensemble de cette opération distribuée. Quel rapprochement effectuer ?',
    options: [
      { id: 'a', label: 'Associer uniquement les lignes ayant la même durée' },
      {
        id: 'b',
        label:
          'Filtrer la requête puis rapprocher les dépendances avec son OperationId',
      },
      {
        id: 'c',
        label:
          'Associer toutes les dépendances du même jour sans autre critère',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'OperationId relie les éléments de télémétrie d’une même opération distribuée. Une durée ou une date commune ne suffit pas à établir cette relation.',
  },
  {
    id: 'full-s1-rotation-order',
    objectiveId: 'S1',
    prompt:
      'Un fournisseur autorise temporairement deux clés actives. L’application met en cache celle lue dans Key Vault. Quelle rotation minimise une interruption évitable ?',
    options: [
      {
        id: 'a',
        label:
          'Révoquer d’abord l’ancienne clé puis attendre que tous les caches expirent',
      },
      {
        id: 'b',
        label:
          'Créer uniquement une version Key Vault sans activer la clé chez le fournisseur',
      },
      {
        id: 'c',
        label:
          'Publier la nouvelle clé valide, rafraîchir les consommateurs et vérifier son adoption avant de révoquer l’ancienne',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'La rotation coordonne fournisseur, coffre et caches consommateurs. Une valeur publiée dans Key Vault ne rend pas à elle seule une clé valide chez le fournisseur.',
  },
];
