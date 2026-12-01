import { beforeEach, expect, jest, test } from '@jest/globals';
import { createLessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';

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
const restart = () => createLessonProgressStore(storage, []);
const day = new Date(2026, 11, 1, 10);

beforeEach(() => {
  records.clear();
  fails = false;
});

test('étude avant premier choix ne compte pas et choix initial ne crédite aucun temps passé', async () => {
  await restart().recordStudyTime(day, 300_000);
  expect(await restart().readStudy(day)).toMatchObject({
    minutes: null,
    milliseconds: 0,
  });
  await restart().setStudyGoal(5, day);
  expect(await restart().readStudy(day)).toMatchObject({
    milliseconds: 0,
    reached: false,
  });
  expect(await restart().readXp()).toMatchObject({ total: 0 });
  await restart().recordStudyTime(day, 300_000);
  expect(await restart().readXp()).toMatchObject({ total: 20 });
});

test('cinq minutes sauvegardées hors ligne donnent vingt XP une fois après redémarrage', async () => {
  await restart().setStudyGoal(5, day);
  await restart().recordStudyTime(day, 299_000);
  expect(await restart().readXp()).toMatchObject({ total: 0 });
  await restart().recordStudyTime(day, 1_000);
  expect(await restart().readXp()).toMatchObject({ total: 20 });
  await restart().recordStudyTime(day, 60_000);
  expect(await restart().readXp()).toMatchObject({ total: 20 });
  expect(await restart().readStudy(day)).toMatchObject({
    minutes: 5,
    milliseconds: 360_000,
    reached: true,
  });
});

test('quinze et trente minutes restent sélectionnées les jours suivants sans retirer les XP acquis', async () => {
  await restart().setStudyGoal(5, day);
  await restart().recordStudyTime(day, 300_000);
  await restart().setStudyGoal(30, day);
  expect(await restart().readXp()).toMatchObject({ total: 20 });
  const tomorrow = new Date(2026, 11, 2, 0);
  expect(await restart().readStudy(tomorrow)).toMatchObject({
    minutes: 30,
    milliseconds: 0,
    reached: false,
  });
  await restart().setStudyGoal(15, tomorrow);
  await restart().recordStudyTime(tomorrow, 900_000);
  expect(await restart().readXp()).toMatchObject({ total: 40 });
});

test('échec de sauvegarde conserve progression précédente puis nouvel essai sans doublon', async () => {
  await restart().setStudyGoal(5, day);
  await restart().recordStudyTime(day, 299_000);
  const previous = [...records];
  fails = true;
  await expect(restart().recordStudyTime(day, 1_000)).rejects.toThrow(
    'Storage unavailable',
  );
  expect([...records]).toEqual(previous);
  fails = false;
  expect(await restart().readXp()).toMatchObject({ total: 0 });
  await restart().recordStudyTime(day, 1_000);
  expect(await restart().readXp()).toMatchObject({ total: 20 });
});

test('révision et objectif conservent leurs données et ne doublent pas XP respectifs', async () => {
  const question = {
    id: 'q',
    prompt: 'Question',
    options: [
      { id: 'yes', label: 'Oui' },
      { id: 'no', label: 'Non' },
    ],
    correctOptionId: 'yes',
    explanation: 'Explication',
  };
  await restart().finalizeQuiz('lesson', false, [
    { lessonId: 'lesson', locale: 'fr', question, correct: false },
  ]);
  await restart().setStudyGoal(5, day);
  await restart().recordStudyTime(day, 300_000);
  const [review] = await restart().readReviews('fr');
  await restart().answerReview(review.id, 'yes');
  expect(await restart().readReviews('fr')).toEqual([]);
  expect(await restart().readStudy(day)).toMatchObject({
    milliseconds: 300_000,
    reached: true,
  });
  expect(await restart().readXp()).toMatchObject({ total: 30 });
  await restart().recordStudyTime(day, 1000);
  expect(await restart().readXp()).toMatchObject({ total: 30 });
});
