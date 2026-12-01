import { z } from 'zod';
import { questionReviewSchema } from './question-review';
import { mockExamAttemptSchema } from './mock-exam';

export const profileColorSchema = z.enum(['neutral', 'blue', 'gold']);
export type ProfileColor = z.infer<typeof profileColorSchema>;

export const learningProgressSchema = z
  .object({
    completed: z.record(z.string(), z.boolean()).readonly(),
    finalizedQuizzes: z.array(z.string()).readonly(),
    completedCourses: z.array(z.string()).readonly(),
    validatedQuizzes: z.array(z.string()).readonly().default([]),
    profileColor: profileColorSchema.default('neutral'),
    studyGoal: z
      .union([z.literal(5), z.literal(15), z.literal(30)])
      .nullable()
      .default(null),
    studyDays: z
      .record(
        z.string(),
        z
          .object({
            milliseconds: z.number().nonnegative(),
            reached: z.boolean(),
          })
          .readonly(),
      )
      .readonly()
      .default({}),
    reviews: z.array(questionReviewSchema).readonly().default([]),
    mockAttempts: z
      .record(z.string(), mockExamAttemptSchema)
      .readonly()
      .default({}),
  })
  .readonly();

export type LearningProgress = z.infer<typeof learningProgressSchema>;
