import { z } from 'zod';

export const kqlPracticeSchema = z
  .object({
    records: z
      .array(
        z
          .object({
            time: z.iso.datetime(),
            status: z.union([z.literal(200), z.literal(500), z.literal(503)]),
          })
          .readonly(),
      )
      .min(1)
      .readonly(),
  })
  .readonly();
export type KqlPractice = z.infer<typeof kqlPracticeSchema>;
