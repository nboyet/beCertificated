import { z } from 'zod';
import { questionSchema } from './lesson-quiz';

export const mockExamAttemptSchema = z
  .object({
    answers: z.array(z.string().min(1).nullable()).min(1).readonly(),
    answerContexts: z
      .array(
        z
          .object({
            locale: z.enum(['fr', 'en']),
            question: questionSchema,
          })
          .readonly()
          .nullable(),
      )
      .readonly()
      .optional(),
    deadline: z.number().int().nonnegative().nullable(),
    result: z
      .object({
        correct: z.number().int().nonnegative(),
        total: z.number().int().positive(),
      })
      .readonly()
      .nullable(),
  })
  .strict()
  .readonly();

export type MockExamAttempt = z.infer<typeof mockExamAttemptSchema>;
