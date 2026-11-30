import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';

export const ai200FullMockQuestionsEn: readonly (LessonQuiz['questions'][number] & {
  readonly objectiveId: string;
})[] = [
  {
    id: 'full-c1-release',
    objectiveId: 'C1',
    prompt:
      'A team must redeploy exactly the bytes of an image validated today in three months. Several pipelines reuse tags. Which reference should be recorded with the release?',
    options: [
      {
        id: 'a',
        label:
          'The repository and its latest tag, resolved at the next deployment',
      },
      {
        id: 'b',
        label:
          'The repository and the image digest, while retaining that image in ACR',
      },
      {
        id: 'c',
        label: 'The registry name and the date of the next deployment',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'The digest identifies specific content. That content must also be retained: a reference cannot restore a deleted image.',
  },
  {
    id: 'full-c2-context',
    objectiveId: 'C2',
    prompt:
      'A developer starts an ACR Tasks build from a folder containing the Dockerfile, source files, and a local secrets file. How can the required sources be sent without sending this secret to the remote builder?',
    options: [
      {
        id: 'a',
        label:
          'Exclude the file from the context with .dockerignore before the build',
      },
      {
        id: 'b',
        label:
          'Delete the secret in the final RUN instruction of the Dockerfile',
      },
      { id: 'c', label: 'Avoid mentioning the secret in the build command' },
    ],
    correctOptionId: 'a',
    explanation:
      'ACR Tasks receives the build context. .dockerignore excludes the secret before transfer; deleting it in a layer is too late.',
  },
  {
    id: 'full-c3-private-image',
    objectiveId: 'C3',
    prompt:
      'An App Service application must pull an image from a private ACR using Azure RBAC roles. No registry password may be stored in its settings. Which configuration should be chosen?',
    options: [
      {
        id: 'a',
        label:
          'Configure image pulls using a managed identity and grant it AcrPull on the registry',
      },
      {
        id: 'b',
        label: 'Give the application identity the Reader role on the registry',
      },
      {
        id: 'c',
        label:
          'Enable only the managed identity without granting permissions on the registry',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'In this RBAC mode, AcrPull authorizes image pulls. App Service must use that identity to access the registry; Reader alone does not grant access to images.',
  },
  {
    id: 'full-c4-canary',
    objectiveId: 'C4',
    prompt:
      'A Container Apps API must test a version on 10% of requests while keeping 90% on the stable version. Both versions must remain active. Which approach meets this need?',
    options: [
      {
        id: 'a',
        label: 'Use a single revision and increase its maximum replica count',
      },
      {
        id: 'b',
        label: 'Replace the image tag without creating a new revision',
      },
      {
        id: 'c',
        label: 'Use multiple active revisions and split traffic 10/90',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Multiple revision mode allows traffic to be split between active versions. Replicas of the same revision run the same version.',
  },
  {
    id: 'full-c5-zero',
    objectiveId: 'C5',
    prompt:
      'A Container Apps worker can scale down to zero replicas. It processes only an external queue. Which setting lets it wake up when work arrives?',
    options: [
      {
        id: 'a',
        label:
          'A CPU rule, because the worker processor sees incoming messages',
      },
      {
        id: 'b',
        label: 'A queue scaling rule with authentication to that queue',
      },
      { id: 'c', label: 'A readiness probe without a scaling rule' },
    ],
    correctOptionId: 'b',
    explanation:
      'A queue rule can observe external work even without an active replica. At zero, no worker processor can provide a CPU signal.',
  },
  {
    id: 'full-c6-selector',
    objectiveId: 'C6',
    prompt:
      'On AKS, pods are Ready with the label app: recherche-v2. The Service still uses the selector app: recherche-v1 and finds no endpoints. Which correction addresses the cause?',
    options: [
      { id: 'a', label: 'Increase the replica count of the recherche-v2 pods' },
      { id: 'b', label: 'Change only the port exposed by the Service' },
      {
        id: 'c',
        label:
          'Align the Service selector with the labels of the intended pods',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'The Service discovers its pods through the selector. More pods or another port cannot fix an empty selection.',
  },
  {
    id: 'full-c7-readiness',
    objectiveId: 'C7',
    prompt:
      'After an AKS deployment, requests fail while the model loads. The process is alive but cannot serve requests yet. Which measure prevents traffic from reaching it too early?',
    options: [
      {
        id: 'a',
        label: 'A liveness probe that succeeds as soon as the process exists',
      },
      { id: 'b', label: 'A higher replica count without checking readiness' },
      {
        id: 'c',
        label:
          'A readiness probe that succeeds only when the service can respond',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Readiness determines whether a pod receives traffic through the Service. A live process may still be initializing.',
  },
  {
    id: 'full-c1-retention',
    objectiveId: 'C1',
    prompt:
      'An ACR cleanup policy will delete old images. A production version must remain available for rollback. What should be checked before deletion?',
    options: [
      {
        id: 'a',
        label: 'Identify and preserve digests in use or reserved for rollback',
      },
      { id: 'b', label: 'Check only that every image still has a tag' },
      { id: 'c', label: 'Check only that currently running containers work' },
    ],
    correctOptionId: 'a',
    explanation:
      'A rollback or a new replica may need to pull the old image. Already running containers do not prove that this image will remain available.',
  },
  {
    id: 'full-c4-state',
    objectiveId: 'C4',
    prompt:
      'A new Container Apps revision has written data in a format incompatible with the old revision. Is routing all traffic back to the old revision sufficient to guarantee a working rollback?',
    options: [
      {
        id: 'a',
        label: 'No, data compatibility or restoration must also be addressed',
      },
      {
        id: 'b',
        label: 'Yes, traffic splitting automatically restores the database',
      },
      {
        id: 'c',
        label:
          'Yes, each revision automatically receives its own copy of the database',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Routing changes the version serving requests, not external data already modified. Data evolution must be planned separately.',
  },
  {
    id: 'full-c6-secret',
    objectiveId: 'C6',
    prompt:
      'An AKS Deployment manifest must provide a token already stored in an authorized Kubernetes Secret. Which declaration avoids copying its plaintext value into the Deployment?',
    options: [
      {
        id: 'a',
        label:
          'A variable using valueFrom.secretKeyRef to reference the Secret key',
      },
      {
        id: 'b',
        label: 'A value variable containing the base64-encoded token',
      },
      {
        id: 'c',
        label: 'An annotation containing the token for the container to find',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'secretKeyRef references the data without duplicating it in the Deployment. The Secret still requires access controls; base64 does not encrypt a secret.',
  },
  {
    id: 'full-d1-pagination',
    objectiveId: 'D1',
    prompt:
      'A Cosmos DB SDK query returns a first page and a continuation token. The interface must allow all results to be viewed. What should happen next?',
    options: [
      { id: 'a', label: 'Present the first page as the complete result' },
      { id: 'b', label: 'Always rerun the same query from its first page' },
      {
        id: 'c',
        label: 'Request subsequent pages using the SDK continuation mechanism',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'One page does not guarantee that all items have been read. The SDK token or iterator allows reading to continue without starting over.',
  },
  {
    id: 'full-d2-indexing',
    objectiveId: 'D2',
    prompt:
      'A Cosmos DB container automatically indexes a large text field never used for filtering or sorting. Writes consume too many RUs. Which change should be tested without removing indexes useful to other queries?',
    options: [
      {
        id: 'a',
        label:
          'Exclude this field from the indexing policy, then measure RUs and affected queries',
      },
      {
        id: 'b',
        label: 'Index more paths to systematically reduce write costs',
      },
      {
        id: 'c',
        label:
          'Disable all indexing assuming other queries will retain their current cost',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Maintaining indexes consumes RUs during writes. Excluding an unused path can reduce this cost, but real queries must be checked before changing the policy.',
  },
  {
    id: 'full-d3-model-change',
    objectiveId: 'D3',
    prompt:
      'A Cosmos DB search engine replaces its embedding model with a model of a different dimension. How can vector comparisons remain consistent?',
    options: [
      {
        id: 'a',
        label:
          'Pad new vectors with zeros and compare them directly with old vectors',
      },
      {
        id: 'b',
        label: 'Keep the old document vectors and change only query vectors',
      },
      {
        id: 'c',
        label:
          'Prepare the appropriate schema and index, then recompute documents and queries with the new model',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Documents and queries must belong to the same vector space. A model change requires a consistent migration, not merely a length adjustment.',
  },
  {
    id: 'full-d4-checkpoint',
    objectiveId: 'D4',
    prompt:
      'A Cosmos DB change feed processor fails while writing a search index. It has not finished the received batch. Which strategy avoids declaring the batch processed when its output is missing?',
    options: [
      {
        id: 'a',
        label: 'Catch the error and return success to advance the checkpoint',
      },
      {
        id: 'b',
        label:
          'Ignore the missing output because the source document still exists',
      },
      {
        id: 'c',
        label:
          'Report the batch failure and make its writes replayable without duplicates',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Reporting failure allows the batch to be retried. Since some output may already exist, its writes must support another execution.',
  },
  {
    id: 'full-d5-parameters',
    objectiveId: 'D5',
    prompt:
      'A Node.js API searches PostgreSQL for a document whose title comes from a form. A title may contain an apostrophe. Which execution preserves this value and SQL security?',
    options: [
      {
        id: 'a',
        label: 'Concatenate the title between apostrophes in the query',
      },
      {
        id: 'b',
        label:
          'Use a $1 parameter and pass the title separately to the PostgreSQL client',
      },
      { id: 'c', label: 'Remove all apostrophes before concatenating' },
    ],
    correctOptionId: 'b',
    explanation:
      'Parameterization separates the SQL command from the data. It preserves the title and avoids treating its contents as SQL.',
  },
  {
    id: 'full-d6-composite-index',
    objectiveId: 'D6',
    prompt:
      'A large PostgreSQL table is often filtered by equality on organisation_id and langue. Plans show expensive full scans. Which candidate should be tested for this recurring filter?',
    options: [
      {
        id: 'a',
        label: 'A vector index on the document text without changing the query',
      },
      {
        id: 'b',
        label: 'A B-tree index on a column never used by this filter',
      },
      {
        id: 'c',
        label:
          'A composite B-tree index on organisation_id and langue, evaluated using real plans',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'A composite index can serve the observed predicates. Its usefulness depends on the data and plan; the other proposed columns do not address this filter.',
  },
  {
    id: 'full-d7-recall',
    objectiveId: 'D7',
    prompt:
      'After adding a pgvector HNSW index, search is faster but misses relevant neighbors compared with an exact reference search. Which approach correctly evaluates the trade-off?',
    options: [
      { id: 'a', label: 'Measure only the average index latency' },
      {
        id: 'b',
        label:
          'Compare recall and latency on representative queries, then adjust search parameters',
      },
      {
        id: 'c',
        label:
          'Treat every index result as the exact list of nearest neighbors',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'HNSW is approximate. An exact reference measures missed neighbors, while latency reveals the cost of parameter settings.',
  },
  {
    id: 'full-d8-capacity',
    objectiveId: 'D8',
    prompt:
      'A PostgreSQL server hosting vectors slows down when the dataset exceeds memory. Measurements show many disk reads and little CPU use. Which analysis should be prioritized?',
    options: [
      { id: 'a', label: 'Increase only the maximum number of connections' },
      {
        id: 'b',
        label:
          'Evaluate memory, index size, and I/O capacity under the real workload',
      },
      { id: 'c', label: 'Increase only CPU resources without examining I/O' },
    ],
    correctOptionId: 'b',
    explanation:
      'The observed waits concern data and indexes read from disk. More connections or CPU will not necessarily resolve this bottleneck.',
  },
  {
    id: 'full-d9-tenant',
    objectiveId: 'D9',
    prompt:
      'A PostgreSQL RAG assistant serves several organizations. The five nearest neighbors across all organizations may be confidential. Which retrieval respects the business boundary?',
    options: [
      {
        id: 'a',
        label:
          'Apply the authorized organization filter when retrieving passages',
      },
      {
        id: 'b',
        label:
          'Send all neighbors to the model, then ask it to hide forbidden passages',
      },
      { id: 'c', label: 'Use vector distance alone as proof of authorization' },
    ],
    correctOptionId: 'a',
    explanation:
      'Authorization must constrain retrieved documents before they are sent to the model. Similarity does not verify the requester’s permissions.',
  },
  {
    id: 'full-d10-pool-budget',
    objectiveId: 'D10',
    prompt:
      'An API scales from 2 to 20 instances, each with a pool of 15 PostgreSQL connections. The server accepts 200 connections, some reserved for other services. What should be reviewed?',
    options: [
      { id: 'a', label: 'Keep 15 because each pool is below 200' },
      {
        id: 'b',
        label:
          'Size the total pools for the 20 instances and the shared server budget',
      },
      {
        id: 'c',
        label: 'Open an additional connection for every waiting request',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'The pools may request 20 × 15, or 300 connections. The limit must be assessed globally, leaving room for other uses.',
  },
  {
    id: 'full-d11-stampede',
    objectiveId: 'D11',
    prompt:
      'A popular Azure Managed Redis entry expires. One hundred simultaneous requests then try to recompute the same expensive value from the database. Which protection targets this overload?',
    options: [
      { id: 'a', label: 'Reduce the TTL further to recompute more often' },
      {
        id: 'b',
        label:
          'Coordinate a single fill per key with a bounded wait for other requests',
      },
      { id: 'c', label: 'Remove timeouts from database calls' },
    ],
    correctOptionId: 'b',
    explanation:
      'Coordinating recomputations limits concurrent reads at expiration. It must remain bounded to allow recovery if the computing worker fails.',
  },
  {
    id: 'full-d12-vector-schema',
    objectiveId: 'D12',
    prompt:
      'A Redis vector index expects 1,536 FLOAT32 values. A new application sends the array as a JSON string, but the client in use expects binary bytes. What should be corrected?',
    options: [
      {
        id: 'a',
        label:
          'Encode the vector using the binary format, type, and dimension expected by the index and client',
      },
      {
        id: 'b',
        label:
          'Increase the number of requested neighbors without changing the encoding',
      },
      {
        id: 'c',
        label: 'Extend the document TTL so Redis converts the string',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'The vector must meet the index and client encoding contract. The number of neighbors and TTL do not convert JSON into a binary vector.',
  },
  {
    id: 'full-i1-subscriptions',
    objectiveId: 'I1',
    prompt:
      'Every accepted request must be processed once by the billing service and also by the audit service, independently of their processing speeds. Which Service Bus model should be chosen?',
    options: [
      {
        id: 'a',
        label:
          'A topic with a separate subscription for each service and idempotent processing',
      },
      {
        id: 'b',
        label: 'A single queue with billing and audit as competing consumers',
      },
      {
        id: 'c',
        label:
          'A single shared subscription where each message is acknowledged by the first available service',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Each subscription receives its own message copy. A shared queue distributes messages among consumers; each processor must still handle repeated deliveries.',
  },
  {
    id: 'full-i2-filter',
    objectiveId: 'I2',
    prompt:
      'An Event Grid subscription must trigger indexing only when blobs are created under the documents/ prefix. Which configuration prevents other events from being delivered to the handler?',
    options: [
      {
        id: 'a',
        label: 'Configure event type and subject filters on the subscription',
      },
      { id: 'b', label: 'Filter only the handler logs after processing' },
      { id: 'c', label: 'Extend the subscription retry delay' },
    ],
    correctOptionId: 'a',
    explanation:
      'Subscription filters select events for delivery by type and subject. Logs and delays do not perform this selection.',
  },
  {
    id: 'full-i3-http-async',
    objectiveId: 'I3',
    prompt:
      'An HTTP Function receives a request that takes several minutes to process. The client must quickly receive an acceptance acknowledgment without losing the work. Which design should be chosen?',
    options: [
      {
        id: 'a',
        label:
          'Start a background promise and respond before any durable recording',
      },
      {
        id: 'b',
        label: 'Respond 200 before attempting to send the request to the queue',
      },
      {
        id: 'c',
        label:
          'Durably record the request in a queue, then respond 202 with a tracking identifier',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Acceptance follows durable recording. Work merely started in memory may disappear when the HTTP execution ends.',
  },
  {
    id: 'full-i4-settings',
    objectiveId: 'I4',
    prompt:
      'A function works locally but its trigger does not start after publication. The referenced connection name exists only in local.settings.json. What is the first correction?',
    options: [
      {
        id: 'a',
        label:
          'Configure the expected setting or identity-based connection in the Azure Function App',
      },
      {
        id: 'b',
        label: 'Change the business code to ignore the missing connection',
      },
      {
        id: 'c',
        label:
          'Publish the same package again assuming the local file will be applied',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Local settings do not automatically become Azure configuration. The trigger must find a correctly configured connection in its environment.',
  },
  {
    id: 'full-i1-dead-letter',
    objectiveId: 'I1',
    prompt:
      'A Service Bus message contains an unrecoverable format. Retries cannot make it valid. Which action enables diagnosis without treating it as a success?',
    options: [
      { id: 'a', label: 'Call Complete and keep only a non-durable trace' },
      {
        id: 'b',
        label: 'Abandon the message indefinitely without recording a reason',
      },
      { id: 'c', label: 'Dead-letter the message with an actionable reason' },
    ],
    correctOptionId: 'c',
    explanation:
      'The dead-letter queue isolates the message with diagnostic information. Inspection and any reprocessing still need to be organized.',
  },
  {
    id: 'full-i1-lock-duration',
    objectiveId: 'I1',
    prompt:
      'Service Bus PeekLock processing may exceed the initial lock duration. Business work must not run in parallel because of an avoidable expiration. Which configuration should be planned?',
    options: [
      { id: 'a', label: 'Call Complete on receipt, then perform the work' },
      {
        id: 'b',
        label:
          'Switch to ReceiveAndDelete to automatically recover interrupted processing',
      },
      {
        id: 'c',
        label:
          'Renew the lock during processing within planned limits and keep processing idempotent',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Renewal limits expirations during long processing. It does not eliminate every possibility of repetition, so idempotency remains necessary.',
  },
  {
    id: 'full-i2-durable-acceptance',
    objectiveId: 'I2',
    prompt:
      'An Event Grid webhook must process an event after a slow call. It responds with success before retaining the event, then its process stops. How can acceptance be made reliable?',
    options: [
      {
        id: 'a',
        label:
          'Durably retain the event or complete its effect before acknowledging success',
      },
      { id: 'b', label: 'Respond even faster to reduce the risk of stopping' },
      {
        id: 'c',
        label: 'Rely on guaranteed redelivery even after a successful response',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'After a delivery is acknowledged as successful, another delivery cannot be relied upon to recover work lost from memory.',
  },
  {
    id: 'full-i3-binding-identity',
    objectiveId: 'I3',
    prompt:
      'A queue-triggered Function must write to Blob Storage through an output binding. The team wants to remove account keys. What must be prepared beyond the binding name?',
    options: [
      {
        id: 'a',
        label:
          'A compatible extension, an identity-based connection, and the data permissions required for writing',
      },
      {
        id: 'b',
        label: 'Only a valid blob path, which automatically grants permissions',
      },
      { id: 'c', label: 'Only the Reader role on the Azure subscription' },
    ],
    correctOptionId: 'a',
    explanation:
      'The binding does not bypass authentication or authorization. Identity-based configuration must be supported and authorized for the target data.',
  },
  {
    id: 'full-i4-smoke',
    objectiveId: 'I4',
    prompt:
      'Publishing a Function App succeeds, but messages produce no output. Which check best establishes that the deployment is operational?',
    options: [
      { id: 'a', label: 'Check only that the publish command returns zero' },
      {
        id: 'b',
        label:
          'Send a controlled test input and verify triggering, diagnostics, and expected output',
      },
      { id: 'c', label: 'Check only that code files appear in the package' },
    ],
    correctOptionId: 'b',
    explanation:
      'Publishing the package does not prove connections, permissions, or real effects. A controlled input verifies the executed path beyond file transfer.',
  },
  {
    id: 'full-s1-version',
    objectiveId: 'S1',
    prompt:
      'An application reads a Key Vault secret using a URL containing a specific version. Rotation creates a new version, but the application continues using the old one. Which explanation fits?',
    options: [
      {
        id: 'a',
        label: 'A new version necessarily replaces the value of all old URLs',
      },
      {
        id: 'b',
        label:
          'Rotation automatically removes the managed identity permissions',
      },
      {
        id: 'c',
        label:
          'The versioned reference remains tied to that version; changing it must be planned',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'A versioned reference pins a version. Adopting another version requires an explicit update or resolution and refresh strategy.',
  },
  {
    id: 'full-s2-validation',
    objectiveId: 'S2',
    prompt:
      'Azure App Configuration provides the maximum number of RAG passages as a string. A change replaces 5 with many. How can the service avoid breaking during refresh?',
    options: [
      { id: 'a', label: 'Pass the string unchanged to the search engine' },
      {
        id: 'b',
        label:
          'Validate the type and bounds, report the error, and retain the last valid configuration',
      },
      {
        id: 'c',
        label: 'Convert any invalid value to zero without reporting a problem',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'External configuration remains input to validate. Preserving a known valid value avoids applying an inconsistent change without hiding the error.',
  },
  {
    id: 'full-s3-sampling',
    objectiveId: 'S3',
    prompt:
      'A client reports a failed request, but no corresponding trace appears. OpenTelemetry export uses sampling. Which conclusion is justified?',
    options: [
      { id: 'a', label: 'The request never reached any application component' },
      {
        id: 'b',
        label:
          'A missing trace does not prove a missing request; also examine sampling and export',
      },
      {
        id: 'c',
        label: 'Every error necessarily bypasses the configured sampling',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Collection may retain only some traces, and export may also fail. Available metrics and logs can help complete the diagnosis.',
  },
  {
    id: 'full-s4-percentile',
    objectiveId: 'S4',
    prompt:
      'A KQL query calculates percentile(DurationMs, 95) for five-minute intervals. One interval returns 800 ms. How should this result be interpreted?',
    options: [
      { id: 'a', label: 'All requests in the interval take exactly 800 ms' },
      {
        id: 'b',
        label:
          'The 95th percentile of observed durations in this interval is estimated at 800 ms',
      },
      {
        id: 'c',
        label: 'The service processed 800 requests in 95% of intervals',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'The percentile describes the distribution of observed durations. It measures neither request volume nor an identical duration for every request.',
  },
  {
    id: 'full-s1-denied',
    objectiveId: 'S1',
    prompt:
      'An application obtains a token with its managed identity, but Key Vault denies access when it tries to read a secret. The vault uses Azure RBAC. Which check distinguishes authentication from authorization?',
    options: [
      {
        id: 'a',
        label:
          'Check this identity’s data role on the vault and applicable network restrictions',
      },
      {
        id: 'b',
        label:
          'Replace the secret with a public variable to bypass the refusal',
      },
      {
        id: 'c',
        label:
          'Assume any valid token grants access to all secrets in the vault',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'A token identifies the caller without granting all permissions. Data permissions and network rules can prevent an authenticated read.',
  },
  {
    id: 'full-s2-refresh',
    objectiveId: 'S2',
    prompt:
      'Two API instances load settings from App Configuration and keep them in memory. After a change, one instance still shows the old value. What should be planned?',
    options: [
      {
        id: 'a',
        label:
          'Assume changing the store immediately rewrites every process memory',
      },
      {
        id: 'b',
        label: 'Move all settings to Key Vault for instant distribution',
      },
      {
        id: 'c',
        label:
          'A refresh policy per instance that accounts for non-simultaneous propagation',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Each process must retrieve configuration according to its refresh policy. The central store does not guarantee simultaneous application in local memory.',
  },
  {
    id: 'full-s3-sensitive',
    objectiveId: 'S3',
    prompt:
      'The team wants to diagnose model calls without exposing confidential prompts in OpenTelemetry spans. Which attributes should be preferred?',
    options: [
      {
        id: 'a',
        label:
          'The full prompt and access token to reproduce each call exactly',
      },
      {
        id: 'b',
        label:
          'Correlation identifiers and non-sensitive measurements such as duration and status',
      },
      {
        id: 'c',
        label:
          'The base64-encoded Key Vault secret to identify the account used',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Duration, status, and correlation help diagnosis without logging confidential content or secrets. Base64 does not protect sensitive information.',
  },
  {
    id: 'full-s4-correlation',
    objectiveId: 'S4',
    prompt:
      'In Application Insights, a slow API request and several dependencies share OperationId. A KQL analysis must retrieve dependencies for this entire distributed operation. Which correlation should be used?',
    options: [
      { id: 'a', label: 'Match only rows with the same duration' },
      {
        id: 'b',
        label:
          'Filter the request, then correlate dependencies using its OperationId',
      },
      {
        id: 'c',
        label:
          'Match all dependencies from the same day without another criterion',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'OperationId links telemetry items belonging to the same distributed operation. A shared duration or date cannot establish that relationship.',
  },
  {
    id: 'full-s1-rotation-order',
    objectiveId: 'S1',
    prompt:
      'A provider temporarily allows two active keys. The application caches the key read from Key Vault. Which rotation minimizes avoidable interruption?',
    options: [
      {
        id: 'a',
        label: 'Revoke the old key first, then wait for all caches to expire',
      },
      {
        id: 'b',
        label:
          'Create only a Key Vault version without activating the key at the provider',
      },
      {
        id: 'c',
        label:
          'Publish the valid new key, refresh consumers, and verify adoption before revoking the old key',
      },
    ],
    correctOptionId: 'c',
    explanation:
      'Rotation coordinates the provider, vault, and consumer caches. Publishing a value in Key Vault does not by itself make a key valid at the provider.',
  },
];
