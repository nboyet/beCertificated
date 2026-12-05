import { z } from 'zod';

const component = z.number().min(-1e100).max(1e100);
const vector = z
  .tuple([component, component])
  .refine(([x, y]) => Math.hypot(x, y) >= 1e-100)
  .readonly();
export const pgvectorPracticeSchema = z
  .object({
    query: vector,
    category: z.string().trim().min(1),
    records: z
      .array(
        z
          .object({
            id: z.string().trim().min(1),
            category: z.string().trim().min(1),
            vector,
          })
          .readonly(),
      )
      .min(1)
      .readonly(),
  })
  .refine(
    (practice) =>
      new Set(practice.records.map((record) => record.id)).size ===
        practice.records.length &&
      practice.records.some((record) => record.category === practice.category),
  )
  .readonly();
export type PgvectorPractice = z.infer<typeof pgvectorPracticeSchema>;
