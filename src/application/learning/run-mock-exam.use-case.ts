import {
  mockExamAttemptSchema,
  type MockExamAttempt,
} from '@/domain/learning/entities/mock-exam';
import type { LessonQuiz } from '@/domain/learning/entities/lesson-quiz';

export interface MockExamStore {
  read(): Promise<unknown>;
  write(attempt: MockExamAttempt): Promise<void>;
  writeResult?(
    attempt: MockExamAttempt,
    questions: LessonQuiz['questions'],
    locale: 'fr' | 'en',
  ): Promise<void>;
}

export function createMockExam(
  store: MockExamStore,
  questions: LessonQuiz['questions'],
  now: () => number = Date.now,
  durationMinutes = 12,
  locale: 'fr' | 'en' = 'fr',
) {
  let attempt: MockExamAttempt | null = null;
  let loaded = false;
  let busy = false;
  let error = false;
  let finalizing = false;
  let failedFinalization = false;
  let retry: (() => Promise<void>) | null = null;
  let changed = () => {};
  const expired = () =>
    !!attempt &&
    !attempt.result &&
    attempt.deadline !== null &&
    now() >= attempt.deadline;
  const score = (answers: MockExamAttempt['answers']) =>
    questions.filter(
      (question, index) => question.correctOptionId === answers[index],
    ).length;
  const snapshot = () => ({
    attempt,
    loaded,
    busy,
    error,
    locked: expired() || !!attempt?.result,
  });
  async function perform(operation: () => Promise<void>) {
    if (busy) return;
    busy = true;
    error = false;
    finalizing = false;
    changed();
    try {
      await operation();
      retry = null;
    } catch {
      error = true;
      failedFinalization = finalizing;
      retry = operation;
    } finally {
      busy = false;
      changed();
    }
  }
  async function save(next: MockExamAttempt) {
    if (next.result && store.writeResult)
      await store.writeResult(next, questions, locale);
    else await store.write(next);
    attempt = next;
  }
  async function finalize() {
    if (attempt && !attempt.result) {
      finalizing = true;
      await save({
        ...attempt,
        result: { correct: score(attempt.answers), total: questions.length },
      });
    }
  }
  async function checkExpiry() {
    if (expired()) {
      changed();
      if (!busy && (!error || !failedFinalization)) await perform(finalize);
    }
  }
  return {
    snapshot,
    subscribe(listener: () => void) {
      changed = listener;
      return () => {
        changed = () => {};
      };
    },
    async load() {
      await perform(async () => {
        const stored = await store.read();
        if (stored !== null) {
          const valid = mockExamAttemptSchema.parse(stored);
          if (
            valid.answers.length !== questions.length ||
            (valid.answerContexts &&
              (valid.answerContexts.length !== questions.length ||
                valid.answerContexts.some(
                  (context, index) =>
                    context && context.question.id !== questions[index].id,
                ))) ||
            valid.answers.some(
              (answer, index) =>
                answer !== null &&
                !questions[index].options.some(
                  (option) => option.id === answer,
                ),
            ) ||
            (valid.result &&
              (valid.result.total !== questions.length ||
                valid.result.correct !== score(valid.answers)))
          )
            throw new Error('Invalid mock exam');
          attempt = valid;
        }
        loaded = true;
        if (expired()) await finalize();
      });
    },
    async start(timed: boolean) {
      await perform(async () => {
        if (!loaded || (attempt && !attempt.result)) return;
        await save({
          answers: questions.map(() => null),
          deadline: timed ? now() + durationMinutes * 60_000 : null,
          result: null,
        });
      });
      await checkExpiry();
    },
    async answer(index: number, option: string) {
      await perform(async () => {
        if (!attempt || attempt.result) return;
        if (expired()) return finalize();
        if (!questions[index]?.options.some((choice) => choice.id === option))
          throw new Error('Invalid answer');
        const answers = [...attempt.answers];
        answers[index] = option;
        const answerContexts = [
          ...(attempt.answerContexts ?? questions.map(() => null)),
        ];
        answerContexts[index] = { locale, question: questions[index] };
        await save({ ...attempt, answers, answerContexts });
      });
      await checkExpiry();
    },
    async finish() {
      await perform(finalize);
    },
    checkExpiry,
    async retry() {
      if (expired()) await perform(finalize);
      else if (retry) await perform(retry);
      await checkExpiry();
    },
  };
}
