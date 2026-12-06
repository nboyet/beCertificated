import AppTabs from '../src/components/app-tabs.web';
import Account from '../src/app/account';
import { router } from 'expo-router';
import { act } from 'expo-router/testing-library';
import { beforeEach, expect, jest, test } from '@jest/globals';
import { createLessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import { recordLessonQuizResult } from '../src/application/learning/record-lesson-quiz-result.use-case';
import { createMockExam } from '../src/application/learning/run-mock-exam.use-case';
import { createReviewedMockExamStore } from '../src/infrastructure/learning/mock-exam-store';
import { fireEvent, screen, cleanup } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import { ai200FullMockQuestions } from '../src/infrastructure/learning/ai-200-full-mock';
import { ai200MockQuestions } from '../src/infrastructure/learning/ai-200-mock';
import { ai200MockQuestionsEn } from '../src/infrastructure/learning/ai-200-mock.en';
import { lessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import catalog from '../src/infrastructure/learning/ai-200-catalog.json';
import { QuestionReviews } from '../src/components/learning/question-reviews';
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockRecords.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      mockRecords.set(key, value);
    },
  },
}));
const mockRecords = new Map<string, string>();
let fails = false;
let time = 0;
const day = 86400000;
const storage = {
  async getItem(key: string) {
    return mockRecords.get(key) ?? null;
  },
  async setItem(key: string, value: string) {
    if (fails) throw new Error('Storage unavailable');
    mockRecords.set(key, value);
  },
};
const restart = () => createLessonProgressStore(storage, [], () => time);
const question = {
  id: 'q',
  prompt: 'Question',
  options: [
    { id: 'yes', label: 'Yes' },
    { id: 'no', label: 'No' },
  ],
  correctOptionId: 'yes',
  explanation: 'Correction',
};
const quiz = { revision: '1', questions: [question] };
beforeEach(() => {
  cleanup();
  mockRecords.clear();
  fails = false;
  time = 0;
});
test('aucune question avant un quiz puis erreur disponible hors ligne après redémarrage', async () => {
  expect(await restart().readReviews('fr')).toEqual([]);
  await recordLessonQuizResult('lesson', quiz, ['no'], restart(), 'fr');
  expect(await restart().readReviews('fr')).toMatchObject([
    { lessonId: 'lesson', question, due: 0 },
  ]);
  expect(await restart().readReviews('en')).toEqual([]);
});
test('question apprise disponible exactement un jour après son quiz', async () => {
  await recordLessonQuizResult('lesson', quiz, ['yes'], restart(), 'fr');
  time = day - 1;
  expect(await restart().readReviews('fr')).toEqual([]);
  time = day;
  expect(await restart().readReviews('fr')).toHaveLength(1);
});
test('réponses correctes espacent de un trois sept puis sept jours et erreur remet un jour', async () => {
  await recordLessonQuizResult('lesson', quiz, ['no'], restart(), 'fr');
  for (const days of [1, 3, 7, 7]) {
    const [item] = await restart().readReviews('fr');
    const before = time;
    await restart().answerReview(item.id, 'yes');
    expect(await restart().readReviews('fr')).toEqual([]);
    time = before + days * day;
    expect(await restart().readReviews('fr')).toHaveLength(1);
  }
  const [item] = await restart().readReviews('fr');
  await restart().answerReview(item.id, 'no');
  expect(await restart().readReviews('fr')).toEqual([]);
  time += day;
  const [reset] = await restart().readReviews('fr');
  expect(reset).toMatchObject({ step: 0, due: time });
  await restart().answerReview(reset.id, 'yes');
  time += day;
  expect(await restart().readReviews('fr')).toHaveLength(1);
});
test('échec sauvegarde préserve données et nouvel essai garde échéance sans doublon', async () => {
  await recordLessonQuizResult('lesson', quiz, ['no'], restart(), 'fr');
  const before = [...mockRecords];
  const [item] = await restart().readReviews('fr');
  fails = true;
  await expect(restart().answerReview(item.id, 'yes')).rejects.toThrow(
    'Storage unavailable',
  );
  expect([...mockRecords]).toEqual(before);
  expect(await restart().readReviews('fr')).toHaveLength(1);
  fails = false;
  await restart().answerReview(item.id, 'yes');
  await recordLessonQuizResult('lesson', quiz, ['no'], restart(), 'fr');
  expect(await restart().readReviews('fr')).toEqual([]);
  time = day;
  expect(await restart().readReviews('fr')).toHaveLength(1);
});
test('échec quiz ne publie aucune révision et conserve progression précédente', async () => {
  await restart().complete('lesson');
  const before = [...mockRecords];
  fails = true;
  await expect(
    recordLessonQuizResult('lesson', quiz, ['no'], restart(), 'fr'),
  ).rejects.toThrow();
  expect([...mockRecords]).toEqual(before);
  expect(await restart().readReviews('fr')).toEqual([]);
});
test('simulation finalisée et révisions sont atomiques et retrouvées sans réseau', async () => {
  const questions = [{ ...question, id: 'mock-c4-revision' }];
  const create = () =>
    createMockExam(
      createReviewedMockExamStore('mock', storage, restart()),
      questions,
    );
  const exam = create();
  await exam.load();
  await exam.start(false);
  await exam.answer(0, 'no');
  const before = [...mockRecords];
  fails = true;
  await exam.finish();
  expect([...mockRecords]).toEqual(before);
  expect(await restart().readReviews('fr')).toEqual([]);
  fails = false;
  await exam.finish();
  expect(await restart().readReviews('fr')).toMatchObject([
    { lessonId: 'container-apps-revisions', question: questions[0] },
  ]);
  const restored = create();
  await restored.load();
  expect(restored.snapshot().attempt?.result).toMatchObject({
    correct: 0,
    total: 1,
  });
});
test('chaque question publiée des deux simulations rejoint une leçon et bonnes réponses attendent un jour', async () => {
  for (const [index, questions] of [
    ai200MockQuestions,
    ai200FullMockQuestions,
  ].entries()) {
    const exam = createMockExam(
      createReviewedMockExamStore(`mock-${index}`, storage, restart()),
      questions,
    );
    await exam.load();
    await exam.start(false);
    for (const [index, question] of questions.entries())
      await exam.answer(index, question.correctOptionId);
    await exam.finish();
    expect(exam.snapshot().error).toBe(false);
  }
  expect(await restart().readReviews('fr')).toEqual([]);
  time = day;
  const saved = await restart().readReviews('fr');
  expect(saved).toHaveLength(48);
  expect(
    saved.every((item) =>
      catalog.some((lesson) => lesson.id === item.lessonId),
    ),
  ).toBe(true);
  expect(await restart().readXp()).toMatchObject({ total: 0 });
});
test('réviser montre correction et lien leçon et permet réessai après échec sauvegarde', async () => {
  await recordLessonQuizResult('lesson', quiz, ['no'], restart(), 'fr');
  let opened = '';
  await renderRouter({
    index: () => (
      <QuestionReviews
        store={restart()}
        openLesson={(id) => {
          opened = id;
        }}
        close={() => {}}
      />
    ),
  });
  await screen.findByText('Question');
  fails = true;
  await fireEvent.press(screen.getByRole('button', { name: 'Yes' }));
  await screen.findByText('Sauvegarde impossible. Réessayez.');
  expect(screen.queryByText('Correction')).toBeNull();
  fails = false;
  await fireEvent.press(screen.getByRole('button', { name: 'Yes' }));
  await screen.findByText('Correction');
  await fireEvent.press(
    screen.getByRole('button', { name: 'Relire la leçon' }),
  );
  expect(opened).toBe('lesson');
  await fireEvent.press(
    screen.getByRole('button', { name: 'Question suivante' }),
  );
  await screen.findByText('Aucune question à réviser maintenant.');
}, 20000);

test('accès aux révisions depuis les leçons et retour', async () => {
  await recordLessonQuizResult('lesson', quiz, ['no'], restart(), 'fr');
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Révisions' }),
  );
  await screen.findByText('Question');
  await fireEvent.press(
    screen.getByRole('button', { name: 'Retour aux leçons' }),
  );
  await screen.findByRole('header', { name: 'Leçons' });
}, 20000);

test('changement de langue pendant une simulation garde chaque réponse dans sa langue de lecture', async () => {
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await fireEvent.press(
    await screen.findByRole('button', {
      name: 'Voir les leçons du cours AI-200',
    }),
  );
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Examen blanc' }),
  );
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Commencer sans chrono' }),
  );
  await screen.findByText(`Question 1 · ${ai200MockQuestions[0].prompt}`);
  await fireEvent.press(
    screen.getByRole('radio', { name: ai200MockQuestions[0].options[0].label }),
  );
  await act(() => router.navigate('/account'));
  await fireEvent.press(screen.getByRole('button', { name: /^Langue/ }));
  await fireEvent.press(screen.getByRole('button', { name: 'English' }));
  await act(() => router.back());
  await screen.findByText(`Question 1 · ${ai200MockQuestionsEn[0].prompt}`);
  expect(
    screen.queryByText(`Question 1 · ${ai200MockQuestions[0].prompt}`),
  ).toBeNull();
  expect(
    screen.getByRole('radio', {
      name: ai200MockQuestionsEn[0].options[0].label,
    }),
  ).toBeChecked();
  await fireEvent.press(
    screen.getByRole('radio', {
      name: ai200MockQuestionsEn[1].options[1].label,
    }),
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Finish exam' }));
  await screen.findByText('Score: 0/8');
  expect(await lessonProgressStore.readReviews('fr')).toMatchObject([
    { question: ai200MockQuestions[0] },
  ]);
  expect(await lessonProgressStore.readReviews('en')).toHaveLength(7);
  expect((await lessonProgressStore.readReviews('en'))[0].question).toEqual(
    ai200MockQuestionsEn[1],
  );
}, 20000);
