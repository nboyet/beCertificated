import type { PgvectorPractice } from '../../domain/learning/entities/pgvector-practice';

export function runPgvectorPractice(
  practice: PgvectorPractice,
  filtered: boolean,
) {
  const [qx, qy] = practice.query;
  return practice.records
    .filter((record) => !filtered || record.category === practice.category)
    .map((record) => {
      const [x, y] = record.vector;
      const distance =
        1 - (qx * x + qy * y) / (Math.hypot(qx, qy) * Math.hypot(x, y));
      return { ...record, distance };
    })
    .sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id));
}
