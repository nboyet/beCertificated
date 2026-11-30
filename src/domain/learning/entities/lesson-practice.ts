import { z } from 'zod';
import { questionSchema } from './lesson-quiz';

const text = z.string().trim().min(1);
export const lessonPracticeSchema = z
  .object({
    instruction: text,
    tags: z
      .array(
        z
          .object({
            tag: text,
            digest: z.string().regex(/^sha256:[a-f0-9]{64}$/),
          })
          .readonly(),
      )
      .length(2)
      .readonly(),
    reference: z.object({ expected: text, explanation: text }).readonly(),
    questions: z.array(questionSchema).length(2).readonly(),
  })
  .readonly()
  .refine(
    (practice) =>
      new Set(practice.tags.map((item) => item.tag)).size ===
        practice.tags.length &&
      new Set(practice.tags.map((item) => item.digest)).size ===
        practice.tags.length &&
      new Set(practice.questions.map((item) => item.id)).size ===
        practice.questions.length,
  );
export type LessonPractice = z.infer<typeof lessonPracticeSchema>;
