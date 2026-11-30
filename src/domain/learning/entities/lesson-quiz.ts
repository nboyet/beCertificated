import { z } from 'zod';

const identifier = z.string().trim().min(1);
const optionSchema = z.object({ id: identifier, label: identifier }).readonly();
export const questionSchema = z
  .object({
    id: identifier,
    prompt: identifier,
    options: z.array(optionSchema).min(2).readonly(),
    correctOptionId: identifier,
    explanation: identifier,
  })
  .readonly()
  .refine(
    (question) =>
      new Set(question.options.map((option) => option.id)).size ===
        question.options.length &&
      question.options.some((option) => option.id === question.correctOptionId),
  );

export const lessonQuizSchema = z
  .object({
    revision: identifier,
    questions: z.array(questionSchema).min(1).readonly(),
  })
  .readonly()
  .refine(
    (quiz) =>
      new Set(quiz.questions.map((question) => question.id)).size ===
      quiz.questions.length,
  );

export type LessonQuiz = z.infer<typeof lessonQuizSchema>;
