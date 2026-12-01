import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MockExamStore } from '@/application/learning/run-mock-exam.use-case';
import { lessonProgressStore } from './lesson-progress-store';

const lessons: Readonly<Record<string, string>> = {
  c1: 'acr-images-tags',
  c2: 'acr-tasks-construction',
  c3: 'app-service-conteneur-configuration',
  c4: 'container-apps-revisions',
  c5: 'container-apps-keda-file',
  c6: 'aks-manifestes-application',
  c7: 'conteneurs-diagnostic-connectivite',
  d1: 'cosmos-sdk-requetes',
  d2: 'cosmos-indexation-coherence-ru',
  d3: 'cosmos-embeddings-recherche-vectorielle',
  d4: 'cosmos-traitement-change-feed',
  d5: 'postgresql-acces-sdk',
  d6: 'postgresql-schema-types-index',
  d7: 'pgvector-efficacite-index',
  d8: 'postgresql-capacite-vectorielle',
  d9: 'postgresql-rag-recherche-filtree',
  d10: 'postgresql-pool-connexions',
  d11: 'redis-cache-expiration-invalidation',
  d12: 'redis-index-vectoriels',
  i1: 'service-bus-traitement-fiabilite',
  i2: 'event-grid-routage-reprises',
  i3: 'functions-api-declencheurs-liaisons',
  i4: 'functions-configuration-deploiement',
  s1: 'key-vault-secrets-rotation',
  s2: 'app-configuration-parametres',
  s3: 'opentelemetry-traces-distribuees',
  s4: 'kql-latence-erreurs',
};
export function mockQuestionLesson(id: string): string {
  if (id === 'full-c1-retention') return 'acr-cycle-publication';
  const lesson = lessons[id.split('-')[1]];
  if (!lesson) throw new Error('Mock question has no owning lesson');
  return lesson;
}
export function createReviewedMockExamStore(
  key: string,
  storage: { getItem(key: string): Promise<string | null> },
  progress: Pick<typeof lessonProgressStore, 'readMock' | 'writeMock'>,
): MockExamStore {
  return {
    async read() {
      const saved = await progress.readMock(key);
      if (saved) return saved;
      const stored = await storage.getItem(key);
      return stored === null ? null : JSON.parse(stored);
    },
    write: (attempt) => progress.writeMock(key, attempt, []),
    writeResult: (attempt, questions, locale) =>
      progress.writeMock(
        key,
        attempt,
        questions.map((question, index) => {
          const context = attempt.answerContexts?.[index];
          const answeredQuestion = context?.question ?? question;
          return {
            lessonId: mockQuestionLesson(answeredQuestion.id),
            locale: context?.locale ?? locale,
            question: answeredQuestion,
            correct:
              answeredQuestion.correctOptionId === attempt.answers[index],
          };
        }),
      ),
  };
}
export const mockExamStore = createReviewedMockExamStore(
  '@beCertified/ai-200-mock/v1',
  AsyncStorage,
  lessonProgressStore,
);
export const fullMockExamStore = createReviewedMockExamStore(
  '@beCertified/ai-200-full-mock/v1',
  AsyncStorage,
  lessonProgressStore,
);
