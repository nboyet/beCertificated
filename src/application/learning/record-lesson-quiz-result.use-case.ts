import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';
import type { LessonProgressStore } from './record-lesson-completion.use-case';

export type LessonQuizResult = {
  readonly correct: number;
  readonly total: number;
  readonly validated: boolean;
};

export async function recordLessonQuizResult(
  lessonId: string,
  quiz: LessonQuiz,
  answers: readonly string[],
  progress: LessonProgressStore,
): Promise<LessonQuizResult> {
  if (answers.length !== quiz.questions.length || quiz.questions.some((question, index) =>
    !question.options.some(option => option.id === answers[index]),
  )) throw new Error('A complete quiz result is required');
  const correct = quiz.questions.filter((question, index) => question.correctOptionId === answers[index]).length;
  const validated = correct * 2 >= quiz.questions.length;
  await progress.setCompleted(lessonId, validated);
  return { correct, total: quiz.questions.length, validated };
}
