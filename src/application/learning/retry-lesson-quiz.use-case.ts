import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';
import { freshQuizAttempt, quizAttemptStatus, type LessonQuizAttemptStore } from './lesson-quiz-attempt';

export async function retryLessonQuiz(
  lessonId: string, quiz: LessonQuiz, attemptNumber: number, store: LessonQuizAttemptStore,
) {
  return store.update(lessonId, quiz, attempt => {
    const status = quizAttemptStatus(quiz, attempt);
    return attempt.number === attemptNumber && status.finished && !status.requiresReread
      ? freshQuizAttempt(attempt.number + 1) : attempt;
  });
}
