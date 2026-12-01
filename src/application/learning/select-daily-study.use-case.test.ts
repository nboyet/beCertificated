import { expect, test } from 'vitest';
import { selectDailyStudy } from './select-daily-study.use-case';

test('due review takes priority even when no downloaded lesson is eligible', async () => {
  const action = await selectDailyStudy('fr', [], {
    readReviews: async () => [
      {
        id: 'due',
        lessonId: 'lesson',
        locale: 'fr',
        due: 0,
        step: 0,
        question: {
          id: 'question',
          prompt: 'Question',
          options: [
            { id: 'yes', label: 'Yes' },
            { id: 'no', label: 'No' },
          ],
          correctOptionId: 'yes',
          explanation: 'Explanation',
        },
      },
    ],
    read: async () => false,
  });
  expect(action).toEqual({ kind: 'review' });
});

test('course order chooses first downloaded unfinished lesson', async () => {
  const completed = new Set(['first']);
  const action = await selectDailyStudy('en', ['first', 'second', 'third'], {
    readReviews: async () => [],
    read: async (id) => completed.has(id),
  });
  expect(action).toEqual({ kind: 'lesson', id: 'second' });
});

test('no due review or eligible unfinished lesson leaves no action', async () => {
  expect(
    await selectDailyStudy('fr', ['done'], {
      readReviews: async () => [],
      read: async () => true,
    }),
  ).toBeNull();
});
