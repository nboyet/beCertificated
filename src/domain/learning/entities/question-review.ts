import { z } from 'zod';
import { questionSchema } from './lesson-quiz';

export const questionReviewSchema = z
  .object({
    id: z.string().min(1),
    lessonId: z.string().min(1),
    locale: z.enum(['fr', 'en']),
    question: questionSchema,
    due: z.number().nonnegative(),
    step: z.number().int().min(0).max(3),
  })
  .readonly();
export type QuestionReview = z.infer<typeof questionReviewSchema>;
