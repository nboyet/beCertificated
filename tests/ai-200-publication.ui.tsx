import { expect, test } from '@jest/globals';
import french from '../public/courses/ai-200.fr.json';
import english from '../public/courses/ai-200.en.json';

test.each([
  ['fr', french],
  ['en', english],
] as const)(
  '%s publication teaches without internal editorial markers or placeholder corrections',
  (_locale, publication) => {
    expect(publication.lessons).toHaveLength(28);
    expect(
      publication.lessons.flatMap((lesson) => lesson.quiz.questions),
    ).toHaveLength(84);
    for (const lesson of publication.lessons) {
      expect(lesson.content).not.toMatch(/^ID\s*:/m);
      expect(
        lesson.sourceLinks.some((source) =>
          source.startsWith('https://learn.microsoft.com/'),
        ),
      ).toBe(true);
      for (const question of lesson.quiz.questions) {
        expect(question.explanation).not.toContain(
          'This choice matches the behavior described in the lesson.',
        );
        expect(question.explanation.length).toBeGreaterThan(60);
      }
    }
  },
);

test('both publications retain the same saved quiz identities and answer contracts', () => {
  const contracts = (publication: typeof french | typeof english) =>
    publication.lessons.map((lesson) => ({
      id: lesson.id,
      revision: lesson.quiz.revision,
      questions: lesson.quiz.questions.map((question) => ({
        id: question.id,
        options: question.options.map((option) => option.id),
        answer: question.correctOptionId,
      })),
    }));
  expect(contracts(english)).toEqual(contracts(french));
});
