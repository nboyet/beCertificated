import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';
import { quizAttemptStatus, type LessonQuizAttemptStore } from './lesson-quiz-attempt';

export async function acknowledgeLessonReread(
  lessonId: string, quiz: LessonQuiz, attemptNumber: number, store: LessonQuizAttemptStore,
) {
  return store.update(lessonId, quiz, attempt => {
    const status = quizAttemptStatus(quiz, attempt);
    return attempt.number === attemptNumber && status.requiresReread
      ? { ...attempt, rereadConfirmed: true } : attempt;
  });
}
