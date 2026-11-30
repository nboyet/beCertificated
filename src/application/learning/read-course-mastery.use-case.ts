export type CourseMastery = {
  readonly validated: number;
  readonly total: number;
  readonly percent: number | null;
};

export function readCourseMastery(
  quizIds: readonly string[],
  validatedQuizzes: readonly string[],
): CourseMastery {
  const distinct = [...new Set(quizIds)];
  const validated = distinct.filter((id) =>
    validatedQuizzes.includes(id),
  ).length;
  return {
    validated,
    total: distinct.length,
    percent: distinct.length
      ? Math.round((validated / distinct.length) * 100)
      : null,
  };
}
