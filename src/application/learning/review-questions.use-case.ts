import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';
import type { QuestionReview } from '../../domain/learning/entities/question-review';

export type ReviewSeed = {
  readonly lessonId: string;
  readonly locale: 'fr' | 'en';
  readonly question: LessonQuiz['questions'][number];
  readonly correct: boolean;
};
export interface QuestionReviewStore {
  readReviews(locale: 'fr' | 'en'): Promise<readonly QuestionReview[]>;
  answerReview(id: string, answer: string): Promise<QuestionReview>;
}
const day = 86400000;
export function seedQuestionReviews(
  previous: readonly QuestionReview[],
  seeds: readonly ReviewSeed[],
  now: number,
) {
  const next = new Map(previous.map((item) => [item.id, item]));
  for (const seed of seeds) {
    const id = JSON.stringify([seed.locale, seed.lessonId, seed.question.id]);
    if (!next.has(id))
      next.set(id, {
        id,
        lessonId: seed.lessonId,
        locale: seed.locale,
        question: seed.question,
        due: now + (seed.correct ? day : 0),
        step: 0,
      });
  }
  return [...next.values()];
}
export function answerQuestionReview(
  item: QuestionReview,
  answer: string,
  now: number,
): QuestionReview {
  if (
    item.due > now ||
    !item.question.options.some((option) => option.id === answer)
  )
    throw new Error('Review is unavailable or answer invalid');
  const correct = answer === item.question.correctOptionId;
  const days = correct ? [1, 3, 7, 7][item.step] : 1;
  return {
    ...item,
    step: correct ? Math.min(3, item.step + 1) : 0,
    due: now + days * day,
  };
}
