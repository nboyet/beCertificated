import { z } from 'zod';
import { lessonPracticeSchema } from './lesson-practice';
import { lessonQuizSchema } from './lesson-quiz';
import { pgvectorPracticeSchema } from './pgvector-practice';
import { kqlPracticeSchema } from './kql-practice';

export const lessonLocaleSchema = z.enum(['en', 'fr']);
export type LessonLocale = z.infer<typeof lessonLocaleSchema>;

export const lessonSchema = z
  .object({
    id: z.string(),
    locale: lessonLocaleSchema,
    content: z.string(),
    version: z.string(),
    verifiedOn: z.string(),
    quiz: lessonQuizSchema.optional(),
    practice: lessonPracticeSchema.optional(),
    kqlPractice: kqlPracticeSchema.optional(),
    pgvectorPractice: pgvectorPracticeSchema.optional(),
    screenshot: z
      .object({
        alt: z.string().trim().min(1),
        caption: z.string().trim().min(1),
        pngBase64: z
          .string()
          .min(60)
          .max(524_288)
          .regex(/^iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/u),
      })
      .readonly()
      .optional(),
    sourceLinks: z.array(z.string()).readonly(),
  })
  .readonly();

export type Lesson = z.infer<typeof lessonSchema>;
