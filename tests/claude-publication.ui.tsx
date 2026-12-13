import { expect, test } from '@jest/globals';
import type { Lesson } from '../src/domain/learning/entities/lesson';

test('les leçons Claude proposent un exercice propre au cas sans répéter le titre du lecteur', () => {
  for (const locale of ['fr', 'en']) {
    const publication: { lessons: Lesson[] } = require(
      `../public/courses/claude-architect.${locale}.json`,
    );
    const exercises = [];
    for (const lesson of publication.lessons) {
      expect(
        lesson.content.startsWith(
          locale === 'fr' ? '## Cas concret' : '## Case',
        ),
      ).toBe(true);
      const heading =
        locale === 'fr' ? '## Mise en pratique' : '## Apply the decision';
      const exercise = lesson.content.split(heading)[1].split('##')[0].trim();
      expect(exercise.length).toBeGreaterThan(100);
      expect(exercise).not.toContain('State the boundary you would enforce');
      expect(exercise).not.toContain(
        'Pour ce cas, précisez la contrainte principale',
      );
      exercises.push(exercise);
    }
    expect(new Set(exercises).size).toBe(39);
  }
});

test('Claude FR/EN publie 39 leçons originales sourcées et 117 questions aux identités compatibles', () => {
  const fr: {
    lessons: Lesson[];
  } = require('../public/courses/claude-architect.fr.json');
  const en: {
    lessons: Lesson[];
  } = require('../public/courses/claude-architect.en.json');
  const titles = require('../src/components/learning/claude-architect-catalog.en.json');
  expect(en.lessons).toHaveLength(39);
  expect(titles).toHaveLength(39);
  expect(new Set(en.lessons.map(({ id }) => id)).size).toBe(39);
  for (const [index, lesson] of en.lessons.entries()) {
    const original = fr.lessons[index];
    expect(lesson.id).toBe(original.id);
    expect(lesson.locale).toBe('en');
    expect(lesson.content).toContain('## Case');
    expect(lesson.content).toContain('## Decision');
    expect(lesson.content).toContain('## Explanation');
    expect(lesson.sourceLinks.length).toBeGreaterThanOrEqual(2);
    expect(lesson.quiz?.revision).toBe(original.quiz?.revision);
    expect(lesson.quiz?.questions).toHaveLength(3);
    for (const [qIndex, question] of (lesson.quiz?.questions ?? []).entries()) {
      expect(question.id).toBe(original.quiz?.questions[qIndex].id);
      expect(question.options.map(({ id }) => id)).toEqual(
        original.quiz?.questions[qIndex].options.map(({ id }) => id),
      );
      expect(question.correctOptionId).toBe(
        original.quiz?.questions[qIndex].correctOptionId,
      );
      expect(question.explanation.length).toBeGreaterThan(100);
      expect(question.explanation).not.toBe(
        original.quiz?.questions[qIndex].explanation,
      );
    }
  }
});
