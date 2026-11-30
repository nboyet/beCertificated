import type { LessonPractice } from '../../domain/learning/entities/lesson-practice';

export function evaluateLessonPractice(
  practice: LessonPractice,
  reference: string,
  selections: ReadonlyMap<string, string>,
) {
  return [
    {
      correct: reference === practice.reference.expected,
      explanation: practice.reference.explanation,
    },
    ...practice.questions.map((question) => ({
      correct: selections.get(question.id) === question.correctOptionId,
      explanation: question.explanation,
    })),
  ];
}
