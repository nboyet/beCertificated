import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';

export const ai200MockQuestionsEn: LessonQuiz['questions'] = [
  {
    id: 'mock-c4-revision',
    prompt:
      'In Container Apps with multiple revision mode enabled, a new revision causes errors. An older active revision is healthy. Which action immediately restores service?',
    options: [
      { id: 'a', label: 'Rebuild all images' },
      { id: 'b', label: 'Route traffic to the healthy revision' },
      { id: 'c', label: 'Increase client timeouts' },
    ],
    correctOptionId: 'b',
    explanation:
      'Traffic splitting allows routing back to an active, healthy revision while diagnosing the issue.',
  },
  {
    id: 'mock-c5-file',
    prompt:
      'Tasks are accumulating in a queue while the replica count stays fixed. Which KEDA signal corresponds to this demand?',
    options: [
      { id: 'a', label: 'The number of pending messages' },
      { id: 'b', label: 'The image size' },
      { id: 'c', label: 'The number of registry tags' },
    ],
    correctOptionId: 'a',
    explanation:
      'The number of pending messages measures work to process and can trigger replica scaling.',
  },
  {
    id: 'mock-d4-repetition',
    prompt:
      'A Cosmos DB change is read again after an interruption. How can the same business effect be prevented from occurring twice?',
    options: [
      { id: 'a', label: 'Create a new UUID on every attempt' },
      { id: 'b', label: 'Disable change tracking' },
      { id: 'c', label: 'Use a stable key and idempotent processing' },
    ],
    correctOptionId: 'c',
    explanation:
      'A stable key identifies a change already processed; repeating it must not add a second effect.',
  },
  {
    id: 'mock-d11-prix',
    prompt:
      'A price has just changed in the database while its old value remains cached. Which action prepares an up-to-date read?',
    options: [
      { id: 'a', label: 'Extend the entry TTL' },
      { id: 'b', label: 'Invalidate the affected entry' },
      { id: 'c', label: 'Increase the cache size' },
    ],
    correctOptionId: 'b',
    explanation:
      'After invalidation, the next read can reload the price from the up-to-date source.',
  },
  {
    id: 'mock-i1-interruption',
    prompt:
      'Service Bus processing in PeekLock mode fails before producing any durable result. How can another attempt be allowed?',
    options: [
      { id: 'a', label: 'Immediately acknowledge with Complete' },
      { id: 'b', label: 'Delete the queue' },
      { id: 'c', label: 'Abandon the message or let its lock expire' },
    ],
    correctOptionId: 'c',
    explanation:
      'Abandoning the message or letting its lock expire makes it available again according to the delivery policy. Complete follows durable success.',
  },
  {
    id: 'mock-i2-evenement',
    prompt:
      'A consumer receives the same Event Grid event twice. Which protection should it provide?',
    options: [
      { id: 'a', label: 'Deduplication based on the event identifier' },
      { id: 'b', label: 'An assumption of guaranteed single delivery' },
      { id: 'c', label: 'A new secret for every delivery' },
    ],
    correctOptionId: 'a',
    explanation:
      'Repeated deliveries are possible; recognizing the identifier avoids repeating the business effect.',
  },
  {
    id: 'mock-s1-secret',
    prompt:
      'An Azure application uses a confidential token that can be renewed. Where should it be stored to avoid publishing it with the code?',
    options: [
      { id: 'a', label: 'In the container image' },
      {
        id: 'b',
        label:
          'In Key Vault, accessible using the application’s authorized identity',
      },
      { id: 'c', label: 'In diagnostic traces' },
    ],
    correctOptionId: 'b',
    explanation:
      'Key Vault separates the secret from the code; an authorized application identity can read it without an access secret embedded in the image.',
  },
  {
    id: 'mock-s3-trace',
    prompt:
      'A slow request passes through an API and then a search service. How can their operations be linked in traces?',
    options: [
      { id: 'a', label: 'Give files the same names' },
      { id: 'b', label: 'Share an ACR tag between services' },
      { id: 'c', label: 'Propagate trace context between services' },
    ],
    correctOptionId: 'c',
    explanation:
      'Trace context correlates operations belonging to the same request and helps locate its latency.',
  },
];
