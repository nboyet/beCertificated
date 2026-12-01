import type { KqlPractice } from '../../domain/learning/entities/kql-practice';

export function runKqlPractice(
  practice: KqlPractice,
  errorsOnly: boolean,
  hourly: boolean,
) {
  const counts = new Map<string, number>();
  for (const record of practice.records) {
    if (errorsOnly ? record.status < 500 : record.status !== 200) continue;
    const key = hourly ? `${record.time.slice(0, 13)}:00:00Z` : 'Total';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].sort(([a], [b]) => a.localeCompare(b));
}
