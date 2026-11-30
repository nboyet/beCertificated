import { beforeEach, expect, jest, test } from '@jest/globals';
import { readProfileColors } from '../src/application/learning/read-profile-colors.use-case';
import { createLessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import { recordLessonQuizResult } from '../src/application/learning/record-lesson-quiz-result.use-case';
import { recordLessonCompletion } from '../src/application/learning/record-lesson-completion.use-case';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {},
}));

const records = new Map<string, string>();
let fails = false;
const storage = {
  async getItem(key: string) {
    return records.get(key) ?? null;
  },
  async setItem(key: string, value: string) {
    if (fails) throw new Error('Storage unavailable');
    records.set(key, value);
  },
};
const courses = [{ id: 'course', lessonIds: ['one', 'two'] }];
const restart = () => createLessonProgressStore(storage, courses);
const quiz = {
  revision: '1',
  questions: [
    {
      id: 'question',
      prompt: 'Question',
      options: [
        { id: 'yes', label: 'Yes' },
        { id: 'no', label: 'No' },
      ],
      correctOptionId: 'yes',
      explanation: 'Explanation',
    },
  ],
};

beforeEach(() => {
  records.clear();
  fails = false;
});

test('premier quiz échoué hors ligne donne dix XP, reprises et autres scores aucun', async () => {
  const store = restart();
  expect(await store.readXp()).toEqual({ total: 0, next: 100, gain: 0 });
  expect(
    await recordLessonQuizResult('one', quiz, ['no'], store),
  ).toMatchObject({ validated: false, xp: { total: 10, next: 100, gain: 10 } });
  expect(await restart().read('one')).toBe(false);
  expect(
    await recordLessonQuizResult('one', quiz, ['yes'], restart()),
  ).toMatchObject({ validated: true, xp: { total: 10, next: 100, gain: 0 } });
  expect(await restart().readXp()).toEqual({ total: 10, next: 100, gain: 0 });
});

test('cours complet donne cinquante XP une fois malgré répétitions et perte de validation', async () => {
  const store = restart();
  expect(await recordLessonCompletion('one', store)).toMatchObject({
    total: 0,
    gain: 0,
  });
  expect(await recordLessonCompletion('two', store)).toEqual({
    total: 50,
    next: 100,
    gain: 50,
  });
  await recordLessonQuizResult('one', quiz, ['no'], store);
  expect(await recordLessonCompletion('one', restart())).toEqual({
    total: 60,
    next: 100,
    gain: 0,
  });
  expect(await recordLessonCompletion('two', restart())).toMatchObject({
    gain: 0,
  });
});

test('cent XP conservés au redémarrage ont pour prochain palier deux cents', async () => {
  const manyCourses = [
    { id: 'first', lessonIds: ['one'] },
    { id: 'second', lessonIds: ['two'] },
  ];
  const store = createLessonProgressStore(storage, manyCourses);
  await recordLessonCompletion('one', store);
  expect(await recordLessonCompletion('two', store)).toEqual({
    total: 100,
    next: 200,
    gain: 50,
  });
  expect(
    await createLessonProgressStore(storage, manyCourses).readXp(),
  ).toEqual({ total: 100, next: 200, gain: 0 });
});

test('échec sauvegarde résultat préserve validation et XP puis retry attribue une fois', async () => {
  const store = restart();
  await recordLessonCompletion('one', store);
  fails = true;
  await expect(
    recordLessonQuizResult('one', quiz, ['no'], store),
  ).rejects.toThrow('Storage unavailable');
  expect(await restart().read('one')).toBe(true);
  expect(await restart().readXp()).toMatchObject({ total: 0 });
  fails = false;
  expect(
    await recordLessonQuizResult('one', quiz, ['no'], store),
  ).toMatchObject({ xp: { total: 10, gain: 10 } });
  expect(
    await recordLessonQuizResult('one', quiz, ['no'], store),
  ).toMatchObject({ xp: { total: 10, gain: 0 } });
});

test('échec dernière leçon préserve cours incomplet et retry donne cinquante XP une fois', async () => {
  const store = restart();
  await recordLessonCompletion('one', store);
  fails = true;
  await expect(recordLessonCompletion('two', store)).rejects.toThrow();
  expect(await restart().read('two')).toBe(false);
  expect(await restart().readXp()).toMatchObject({ total: 0 });
  fails = false;
  expect(await recordLessonCompletion('two', store)).toMatchObject({
    total: 50,
    gain: 50,
  });
  expect(await recordLessonCompletion('two', restart())).toMatchObject({
    total: 50,
    gain: 0,
  });
});

test('rétroactivité exige cours enregistré complet sans déduire un quiz de sa validation', async () => {
  records.set('@beCertified/lesson-progress/v1/one', 'completed');
  expect(await restart().readXp()).toEqual({ total: 0, next: 100, gain: 0 });
  records.set('@beCertified/lesson-progress/v1/two', 'completed');
  expect(await restart().readXp()).toEqual({ total: 50, next: 100, gain: 50 });
  expect(await restart().readXp()).toEqual({ total: 50, next: 100, gain: 0 });
  expect(
    await recordLessonQuizResult('one', quiz, ['no'], restart()),
  ).toMatchObject({ xp: { total: 60, gain: 10 } });
});

test('échec rétroactivité conserve preuves et réessai attribue une seule fois', async () => {
  for (const id of ['one', 'two'])
    records.set(`@beCertified/lesson-progress/v1/${id}`, 'completed');
  fails = true;
  await expect(restart().readXp()).rejects.toThrow();
  expect(await restart().read('one')).toBe(true);
  fails = false;
  expect(await restart().readXp()).toMatchObject({ total: 50, gain: 50 });
  expect(await restart().readXp()).toMatchObject({ total: 50, gain: 0 });
});

test('finalisations simultanées sur même stockage ne doublent ni quiz ni cours', async () => {
  await Promise.all([
    recordLessonQuizResult('one', quiz, ['yes'], restart()),
    recordLessonQuizResult('one', quiz, ['yes'], restart()),
    recordLessonQuizResult('two', quiz, ['yes'], restart()),
  ]);
  expect(await restart().readXp()).toMatchObject({ total: 70 });
});

test('maîtrise conserve les validations distinctes hors ligne et ignore simples finalisations', async () => {
  const ids = ['one', 'two', 'three', 'four'];
  const restartMastery = () =>
    createLessonProgressStore(storage, [{ id: 'course', lessonIds: ids }]);
  expect(await restartMastery().readMastery(ids)).toEqual({
    validated: 0,
    total: 4,
    percent: 0,
  });
  await recordLessonQuizResult('one', quiz, ['yes'], restartMastery());
  expect(await restartMastery().readMastery(ids)).toEqual({
    validated: 1,
    total: 4,
    percent: 25,
  });
  await recordLessonQuizResult('one', quiz, ['no'], restartMastery());
  await recordLessonQuizResult('two', quiz, ['no'], restartMastery());
  expect(await restartMastery().readMastery(ids)).toEqual({
    validated: 1,
    total: 4,
    percent: 25,
  });
  await recordLessonQuizResult('two', quiz, ['yes'], restartMastery());
  expect(await restartMastery().readMastery([...ids, 'one'])).toEqual({
    validated: 2,
    total: 4,
    percent: 50,
  });
  expect(await restartMastery().readMastery([])).toEqual({
    validated: 0,
    total: 0,
    percent: null,
  });
});

test('maîtrise rétroactive requiert preuve explicite et sauvegarde échouée ne valide rien', async () => {
  records.set('@beCertified/lesson-progress/v1/one', 'completed');
  expect(await restart().readMastery(['one', 'two'])).toMatchObject({
    validated: 0,
  });
  records.set(
    '@beCertified/lesson-progress/v1/xp-snapshot',
    JSON.stringify({
      completed: { one: true },
      finalizedQuizzes: ['one'],
      completedCourses: [],
      validatedQuizzes: ['one'],
    }),
  );
  expect(await restart().readMastery(['one', 'two'])).toMatchObject({
    validated: 1,
  });
  fails = true;
  await expect(
    recordLessonQuizResult('two', quiz, ['yes'], restart()),
  ).rejects.toThrow();
  expect(await restart().readMastery(['one', 'two'])).toMatchObject({
    validated: 1,
  });
  fails = false;
  await recordLessonQuizResult('two', quiz, ['yes'], restart());
  expect(await restart().readMastery(['one', 'two'])).toMatchObject({
    validated: 2,
  });
});

test.each([
  [0, ['neutral']],
  [90, ['neutral']],
  [100, ['neutral', 'blue']],
  [190, ['neutral', 'blue']],
  [200, ['neutral', 'blue', 'gold']],
] as const)(
  'couleurs au total sauvegardé %i sans dépense ni équipement automatique',
  async (total, unlocked) => {
    records.set(
      '@beCertified/lesson-progress/v1/xp-snapshot',
      JSON.stringify({
        completed: {},
        finalizedQuizzes: Array.from({ length: total / 10 }, (_, index) =>
          String(index),
        ),
        completedCourses: [],
      }),
    );
    expect(await restart().readProfile()).toEqual({
      selected: 'neutral',
      unlocked,
    });
  },
);

test('couleur équipée explicitement persiste, refus verrouillé et échec préservent sélection et XP', async () => {
  records.set(
    '@beCertified/lesson-progress/v1/xp-snapshot',
    JSON.stringify({
      completed: {},
      finalizedQuizzes: [],
      completedCourses: ['a', 'b', 'c', 'd'],
    }),
  );
  await restart().equipColor('blue');
  expect(await restart().readProfile()).toMatchObject({ selected: 'blue' });
  fails = true;
  await expect(restart().equipColor('gold')).rejects.toThrow();
  expect(await restart().readProfile()).toMatchObject({ selected: 'blue' });
  fails = false;
  await restart().equipColor('gold');
  expect(await restart().readProfile()).toMatchObject({ selected: 'gold' });
  await restart().equipColor('neutral');
  expect(await restart().readProfile()).toMatchObject({ selected: 'neutral' });
  expect(await restart().readXp()).toMatchObject({ total: 200 });
  records.clear();
  await expect(restart().equipColor('gold')).rejects.toThrow();
  expect(await restart().readProfile()).toEqual({
    selected: 'neutral',
    unlocked: ['neutral'],
  });
});

test.each([
  [0, ['neutral']],
  [99, ['neutral']],
  [100, ['neutral', 'blue']],
  [199, ['neutral', 'blue']],
  [200, ['neutral', 'blue', 'gold']],
] as const)('contrat couleurs à %i XP', (total, unlocked) => {
  expect(readProfileColors(total, 'neutral')).toEqual({
    selected: 'neutral',
    unlocked,
  });
});

test('échec XP au seuil ne débloque rien avant sauvegarde réussie et ne change pas couleur équipée', async () => {
  records.set(
    '@beCertified/lesson-progress/v1/xp-snapshot',
    JSON.stringify({
      completed: {},
      finalizedQuizzes: Array.from({ length: 9 }, (_, index) => `old-${index}`),
      completedCourses: [],
    }),
  );
  fails = true;
  await expect(
    recordLessonQuizResult('one', quiz, ['no'], restart()),
  ).rejects.toThrow();
  expect(await restart().readProfile()).toEqual({
    selected: 'neutral',
    unlocked: ['neutral'],
  });
  fails = false;
  await recordLessonQuizResult('one', quiz, ['no'], restart());
  expect(await restart().readProfile()).toEqual({
    selected: 'neutral',
    unlocked: ['neutral', 'blue'],
  });
  expect(await restart().readMastery(['one', 'two'])).toMatchObject({
    validated: 0,
  });
});
