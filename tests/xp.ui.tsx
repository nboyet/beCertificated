import { beforeEach, expect, jest, test } from '@jest/globals';
import { createLessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import { recordLessonQuizResult } from '../src/application/learning/record-lesson-quiz-result.use-case';
import { recordLessonCompletion } from '../src/application/learning/record-lesson-completion.use-case';

jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: {} }));

const records = new Map<string, string>();
let fails = false;
const storage = {
  async getItem(key: string) { return records.get(key) ?? null; },
  async setItem(key: string, value: string) {
    if (fails) throw new Error('Storage unavailable');
    records.set(key, value);
  },
};
const courses = [{ id: 'course', lessonIds: ['one', 'two'] }];
const restart = () => createLessonProgressStore(storage, courses);
const quiz = { revision: '1', questions: [{ id: 'question', prompt: 'Question', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }], correctOptionId: 'yes', explanation: 'Explanation' }] };

beforeEach(() => { records.clear(); fails = false; });

test('premier quiz échoué hors ligne donne dix XP, reprises et autres scores aucun', async () => {
  const store = restart();
  expect(await store.readXp()).toEqual({ total: 0, next: 100, gain: 0 });
  expect(await recordLessonQuizResult('one', quiz, ['no'], store)).toMatchObject({ validated: false, xp: { total: 10, next: 100, gain: 10 } });
  expect(await restart().read('one')).toBe(false);
  expect(await recordLessonQuizResult('one', quiz, ['yes'], restart())).toMatchObject({ validated: true, xp: { total: 10, next: 100, gain: 0 } });
  expect(await restart().readXp()).toEqual({ total: 10, next: 100, gain: 0 });
});

test('cours complet donne cinquante XP une fois malgré répétitions et perte de validation', async () => {
  const store = restart();
  expect(await recordLessonCompletion('one', store)).toMatchObject({ total: 0, gain: 0 });
  expect(await recordLessonCompletion('two', store)).toEqual({ total: 50, next: 100, gain: 50 });
  await recordLessonQuizResult('one', quiz, ['no'], store);
  expect(await recordLessonCompletion('one', restart())).toEqual({ total: 60, next: 100, gain: 0 });
  expect(await recordLessonCompletion('two', restart())).toMatchObject({ gain: 0 });
});

test('cent XP conservés au redémarrage ont pour prochain palier deux cents', async () => {
  const manyCourses = [{ id: 'first', lessonIds: ['one'] }, { id: 'second', lessonIds: ['two'] }];
  const store = createLessonProgressStore(storage, manyCourses);
  await recordLessonCompletion('one', store);
  expect(await recordLessonCompletion('two', store)).toEqual({ total: 100, next: 200, gain: 50 });
  expect(await createLessonProgressStore(storage, manyCourses).readXp()).toEqual({ total: 100, next: 200, gain: 0 });
});

test('échec sauvegarde résultat préserve validation et XP puis retry attribue une fois', async () => {
  const store = restart();
  await recordLessonCompletion('one', store);
  fails = true;
  await expect(recordLessonQuizResult('one', quiz, ['no'], store)).rejects.toThrow('Storage unavailable');
  expect(await restart().read('one')).toBe(true);
  expect(await restart().readXp()).toMatchObject({ total: 0 });
  fails = false;
  expect(await recordLessonQuizResult('one', quiz, ['no'], store)).toMatchObject({ xp: { total: 10, gain: 10 } });
  expect(await recordLessonQuizResult('one', quiz, ['no'], store)).toMatchObject({ xp: { total: 10, gain: 0 } });
});

test('échec dernière leçon préserve cours incomplet et retry donne cinquante XP une fois', async () => {
  const store = restart();
  await recordLessonCompletion('one', store);
  fails = true;
  await expect(recordLessonCompletion('two', store)).rejects.toThrow();
  expect(await restart().read('two')).toBe(false);
  expect(await restart().readXp()).toMatchObject({ total: 0 });
  fails = false;
  expect(await recordLessonCompletion('two', store)).toMatchObject({ total: 50, gain: 50 });
  expect(await recordLessonCompletion('two', restart())).toMatchObject({ total: 50, gain: 0 });
});

test('rétroactivité exige cours enregistré complet sans déduire un quiz de sa validation', async () => {
  records.set('@beCertified/lesson-progress/v1/one', 'completed');
  expect(await restart().readXp()).toEqual({ total: 0, next: 100, gain: 0 });
  records.set('@beCertified/lesson-progress/v1/two', 'completed');
  expect(await restart().readXp()).toEqual({ total: 50, next: 100, gain: 50 });
  expect(await restart().readXp()).toEqual({ total: 50, next: 100, gain: 0 });
  expect(await recordLessonQuizResult('one', quiz, ['no'], restart())).toMatchObject({ xp: { total: 60, gain: 10 } });
});

test('échec rétroactivité conserve preuves et réessai attribue une seule fois', async () => {
  for (const id of ['one', 'two']) records.set(`@beCertified/lesson-progress/v1/${id}`, 'completed');
  fails = true;
  await expect(restart().readXp()).rejects.toThrow();
  expect(await restart().read('one')).toBe(true);
  fails = false;
  expect(await restart().readXp()).toMatchObject({ total: 50, gain: 50 });
  expect(await restart().readXp()).toMatchObject({ total: 50, gain: 0 });
});

test('finalisations simultanées sur même stockage ne doublent ni quiz ni cours', async () => {
  await Promise.all([recordLessonQuizResult('one', quiz, ['yes'], restart()), recordLessonQuizResult('one', quiz, ['yes'], restart()), recordLessonQuizResult('two', quiz, ['yes'], restart())]);
  expect(await restart().readXp()).toMatchObject({ total: 70 });
});
