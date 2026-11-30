import { z } from 'zod';

export const profileColorSchema = z.enum(['neutral', 'blue', 'gold']);
export type ProfileColor = z.infer<typeof profileColorSchema>;

export const learningProgressSchema = z
  .object({
    completed: z.record(z.string(), z.boolean()).readonly(),
    finalizedQuizzes: z.array(z.string()).readonly(),
    completedCourses: z.array(z.string()).readonly(),
    validatedQuizzes: z.array(z.string()).readonly().default([]),
    profileColor: profileColorSchema.default('neutral'),
  })
  .readonly();

export type LearningProgress = z.infer<typeof learningProgressSchema>;
