import { z } from 'zod';

export const learningProgressSchema = z.object({
  completed: z.record(z.string(), z.boolean()).readonly(),
  finalizedQuizzes: z.array(z.string()).readonly(),
  completedCourses: z.array(z.string()).readonly(),
}).readonly();

export type LearningProgress = z.infer<typeof learningProgressSchema>;
