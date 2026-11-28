import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';
import type { LessonQuizAttemptStore } from './lesson-quiz-attempt';

export async function answerLessonQuiz(
  lessonId: string, quiz: LessonQuiz, attemptNumber: number,
  questionId: string, optionId: string, store: LessonQuizAttemptStore,
) {
  return store.update(lessonId, quiz, attempt => {
    const question = quiz.questions.find(candidate => candidate.id === questionId);
    if (attempt.number !== attemptNumber || attempt.answers.some(answer => answer.questionId === questionId) ||
      !question?.options.some(option => option.id === optionId)) return attempt;
    return { ...attempt, answers: [...attempt.answers, { questionId, optionId }] };
  });
}
