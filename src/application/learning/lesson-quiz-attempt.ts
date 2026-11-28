import { z } from 'zod';
import type { LessonQuiz } from '../../domain/learning/entities/lesson-quiz';

export const quizAttemptSchema = z.object({
  number: z.number().int().positive(),
  answers: z.array(z.object({ questionId: z.string(), optionId: z.string() }).readonly()).readonly(),
  rereadConfirmed: z.boolean(),
}).readonly();
export type QuizAttempt = z.infer<typeof quizAttemptSchema>;

export interface LessonQuizAttemptStore {
  read(lessonId: string, quiz: LessonQuiz): Promise<QuizAttempt>;
  update(lessonId: string, quiz: LessonQuiz, transition: (attempt: QuizAttempt) => QuizAttempt): Promise<QuizAttempt>;
}

export function freshQuizAttempt(number = 1): QuizAttempt {
  return { number, answers: [], rereadConfirmed: false };
}

export function quizAttemptStatus(quiz: LessonQuiz, attempt: QuizAttempt) {
  const correct = attempt.answers.filter(answer =>
    quiz.questions.some(question => question.id === answer.questionId && question.correctOptionId === answer.optionId),
  ).length;
  const mistakes = attempt.answers.length - correct;
  const finished = attempt.answers.length === quiz.questions.length;
  return { correct, mistakes, finished, requiresReread: finished && mistakes >= 3 && !attempt.rereadConfirmed };
}

export function validQuizAttempt(quiz: LessonQuiz, value: unknown): QuizAttempt {
  const attempt = quizAttemptSchema.parse(value);
  const unique = new Set(attempt.answers.map(answer => answer.questionId)).size === attempt.answers.length;
  const known = attempt.answers.every(answer => quiz.questions.some(question =>
    question.id === answer.questionId && question.options.some(option => option.id === answer.optionId),
  ));
  const status = quizAttemptStatus(quiz, attempt);
  if (!unique || !known || (attempt.rereadConfirmed && (!status.finished || status.mistakes < 3))) {
    throw new Error('Invalid quiz attempt');
  }
  return attempt;
}
