import type { LessonLocale } from '../../domain/learning/entities/lesson';
import type { LessonProgressStore } from './record-lesson-completion.use-case';
import type { QuestionReviewStore } from './review-questions.use-case';

export type DailyStudyAction =
  { kind: 'review' } | { kind: 'lesson'; id: string } | null;

export async function selectDailyStudy(
  locale: LessonLocale,
  eligibleLessonIds: readonly string[],
  store: Pick<LessonProgressStore, 'read'> &
    Pick<QuestionReviewStore, 'readReviews'>,
): Promise<DailyStudyAction> {
  if ((await store.readReviews(locale)).length) return { kind: 'review' };
  for (const id of eligibleLessonIds) {
    if (!(await store.read(id))) return { kind: 'lesson', id };
  }
  return null;
}
