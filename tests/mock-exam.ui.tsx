import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import {
  act,
  cleanup,
  fireEvent,
  renderRouter,
  screen,
  waitFor,
} from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import { lessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import { mockExamStore } from '../src/infrastructure/learning/mock-exam-store';

const mockExamRecords = new Map<string, string>();
let mockExamWriteFails = false;
let mockExamWritePending: Promise<void> | undefined;

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockExamRecords.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      await mockExamWritePending;
      if (mockExamWriteFails) throw new Error('Storage unavailable');
      mockExamRecords.set(key, value);
    },
  },
}));

const correct = [1, 0, 2, 1, 2, 0, 1, 2];
const time = (value: string) =>
  jest.setSystemTime(new Date(`2026-11-29T${value}:00Z`));

beforeEach(() => {
  mockExamRecords.clear();
  mockExamWriteFails = false;
  mockExamWritePending = undefined;
  jest.useFakeTimers({
    doNotFake: [
      'nextTick',
      'setImmediate',
      'clearImmediate',
      'setInterval',
      'clearInterval',
      'setTimeout',
      'clearTimeout',
      'performance',
      'queueMicrotask',
    ],
  });
  time('10:00');
  globalThis.fetch = async () => {
    throw new Error('Offline');
  };
});

afterEach(async () => {
  await cleanup();
  jest.useRealTimers();
});

async function press(name: string) {
  await fireEvent.press(screen.getByRole('button', { name }));
}

async function openExam(full = false) {
  await renderRouter({ index: Lessons }, { initialUrl: '/' });
  await press('Voir les leçons du cours AI-200');
  await press(full ? 'Examen blanc complet' : 'Examen blanc');
  await screen.findByText(
    full ? 'Examen blanc complet AI-200' : 'Examen blanc AI-200',
  );
}

async function answer(question: number, option: number) {
  const index = (question - 1) * 3 + option;
  await fireEvent.press(screen.getAllByRole('radio')[index]);
  await waitFor(() =>
    expect(screen.getAllByRole('radio')[index]).toBeChecked(),
  );
}

test('examen hors ligne propose deux modes et avertit avant le départ chronométré', async () => {
  await openExam();
  expect(
    screen.getByText(
      'Le chronomètre continue même si vous fermez l’application.',
    ),
  ).toBeTruthy();
  expect(
    screen.getByRole('button', { name: 'Commencer sans chrono' }),
  ).toBeEnabled();
  await press('Commencer avec chrono');
  expect(await screen.findByText('Temps restant : 12:00')).toBeTruthy();
  expect(screen.getAllByRole('radio')).toHaveLength(24);
  expect(screen.queryByText(/Score :/)).toBeNull();
});

test('cinq bonnes réponses deux erreurs une absence donnent 5 sur 8 seulement à la fin sans progression', async () => {
  await openExam();
  await press('Commencer sans chrono');
  for (let index = 0; index < 7; index++)
    await answer(
      index + 1,
      index < 5 ? correct[index] : (correct[index] + 1) % 3,
    );
  expect(screen.queryByText(/Score :/)).toBeNull();
  expect(screen.queryByRole('header', { name: 'Corrections' })).toBeNull();
  await press('Terminer l’examen');
  expect(
    await screen.findByRole('header', { name: 'Corrections' }),
  ).toBeTruthy();
  expect(await screen.findByText('Score : 5/8')).toBeTruthy();
  expect(screen.queryByRole('radio', { disabled: false })).toBeNull();
  const result = await mockExamStore.read();
  const submit = screen.queryByRole('button', { name: 'Terminer l’examen' });
  if (submit) await fireEvent.press(submit);
  expect(await mockExamStore.read()).toEqual(result);
  expect(await lessonProgressStore.readXp()).toMatchObject({ total: 0 });
  expect(await lessonProgressStore.read('acr-images-tags')).toBe(false);
  await cleanup();
  await openExam();
  expect(await screen.findByText('Score : 5/8')).toBeTruthy();
});

test('redémarrage à 10h05 conserve réponse et échéance 10h12 puis 10h13 termine une seule fois', async () => {
  await openExam();
  await press('Commencer avec chrono');
  await answer(1, correct[0]);
  await cleanup();
  time('10:05');
  await openExam();
  expect(await screen.findByText('Temps restant : 07:00')).toBeTruthy();
  expect(screen.getAllByRole('radio')[correct[0]]).toBeChecked();
  await cleanup();
  time('10:13');
  await openExam();
  expect(await screen.findByText('Score : 1/8')).toBeTruthy();
  const result = await mockExamStore.read();
  await cleanup();
  await openExam();
  expect(await screen.findByText('Score : 1/8')).toBeTruthy();
  expect(await mockExamStore.read()).toEqual(result);
});

test('sans chrono redémarre après treize minutes avec réponse modifiable et attend soumission', async () => {
  await openExam();
  await press('Commencer sans chrono');
  await answer(1, 0);
  await cleanup();
  time('10:13');
  await openExam();
  expect(screen.queryByText(/Score :/)).toBeNull();
  expect(screen.getAllByRole('radio')[0]).toBeChecked();
  await answer(1, correct[0]);
  await press('Terminer l’examen');
  expect(await screen.findByText('Score : 1/8')).toBeTruthy();
});

test.each(['départ', 'réponse', 'résultat'])(
  'échec de sauvegarde du %s conserve dernier état et permet réessayer',
  async (stage) => {
    await openExam();
    if (stage !== 'départ') await press('Commencer sans chrono');
    if (stage === 'résultat') await answer(1, correct[0]);
    const previous = mockExamRecords.get('@beCertified/ai-200-mock/v1');
    mockExamWriteFails = true;
    if (stage === 'départ') await press('Commencer sans chrono');
    if (stage === 'réponse')
      await fireEvent.press(screen.getAllByRole('radio')[correct[0]]);
    if (stage === 'résultat') await press('Terminer l’examen');
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(mockExamRecords.get('@beCertified/ai-200-mock/v1')).toBe(previous);
    expect(screen.queryByText(/Score :/)).toBeNull();
    mockExamWriteFails = false;
    await press('Réessayer');
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    if (stage === 'résultat')
      expect(await screen.findByText('Score : 1/8')).toBeTruthy();
    else expect(screen.getAllByRole('radio')).toHaveLength(24);
  },
);

test('retour attend la sauvegarde acceptée avant de quitter l’examen', async () => {
  await openExam();
  await press('Commencer sans chrono');
  let release!: () => void;
  mockExamWritePending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await fireEvent.press(screen.getAllByRole('radio')[correct[0]]);
  try {
    expect(
      screen.getByRole('button', { name: 'Retour au cours' }),
    ).toBeDisabled();
    await press('Retour au cours');
    expect(screen.getByText('Examen blanc AI-200')).toBeTruthy();
  } finally {
    await act(async () => {
      release();
    });
  }
  await waitFor(() =>
    expect(
      screen.getByRole('button', { name: 'Retour au cours' }),
    ).toBeEnabled(),
  );
  await press('Retour au cours');
  await press('Examen blanc');
  await waitFor(() =>
    expect(screen.getAllByRole('radio')[correct[0]]).toBeChecked(),
  );
});

test('échéance avec échec de sauvegarde bloque les choix et réessayer termine le résultat précédent', async () => {
  await openExam();
  await press('Commencer avec chrono');
  await answer(1, correct[0]);
  const previous = mockExamRecords.get('@beCertified/ai-200-mock/v1');
  await cleanup();
  time('10:13');
  mockExamWriteFails = true;
  await openExam();
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByRole('radio', { disabled: false })).toBeNull();
  expect(mockExamRecords.get('@beCertified/ai-200-mock/v1')).toBe(previous);
  mockExamWriteFails = false;
  await press('Réessayer');
  expect(await screen.findByText('Score : 1/8')).toBeTruthy();
});

function fullQuestions(): typeof import('../src/infrastructure/learning/ai-200-full-mock').ai200FullMockQuestions {
  return require('../src/infrastructure/learning/ai-200-full-mock')
    .ai200FullMockQuestions;
}

async function fullAnswer(question: number, correctAnswer = true) {
  const item = fullQuestions()[question];
  const option = item.options.findIndex((choice) =>
    correctAnswer
      ? choice.id === item.correctOptionId
      : choice.id !== item.correctOptionId,
  );
  const offset = fullQuestions()
    .slice(0, question)
    .reduce((total, entry) => total + entry.options.length, 0);
  await fireEvent.press(screen.getAllByRole('radio')[offset + option]);
  await waitFor(() =>
    expect(screen.getAllByRole('radio')[offset + option]).toBeChecked(),
  );
}

test('examen complet présente quarante questions originales couvrant les vingt-sept objectifs selon 10 12 9 9', async () => {
  await openExam(true);
  await press('Commencer sans chrono');
  const questions = fullQuestions();
  const catalog =
    require('../src/infrastructure/learning/ai-200-catalog.json') as {
      objective: string;
    }[];
  expect(questions).toHaveLength(40);
  expect(new Set(questions.map((question) => question.id)).size).toBe(40);
  expect(new Set(questions.map((question) => question.prompt)).size).toBe(40);
  expect(new Set(questions.map((question) => question.objectiveId))).toEqual(
    new Set(catalog.map((item) => item.objective)),
  );
  expect(
    ['C', 'D', 'I', 'S'].map(
      (domain) =>
        questions.filter((question) => question.objectiveId.startsWith(domain))
          .length,
    ),
  ).toEqual([10, 12, 9, 9]);
  expect(screen.getAllByRole('radio')).toHaveLength(
    fullQuestions().reduce(
      (total, question) => total + question.options.length,
      0,
    ),
  );
  for (const question of questions) {
    expect(screen.getByText(question.prompt, { exact: false })).toBeTruthy();
    expect(
      question.options.filter(
        (option) => option.id === question.correctOptionId,
      ),
    ).toHaveLength(1);
    expect(question.explanation.trim().length).toBeGreaterThan(0);
    expect(screen.queryByText(question.explanation)).toBeNull();
  }
});

test('examen complet trente bonnes cinq erreurs cinq absences donnent trente sur quarante avec corrections finales sans progression', async () => {
  await openExam(true);
  await press('Commencer sans chrono');
  for (let index = 0; index < 35; index++) await fullAnswer(index, index < 30);
  expect(screen.queryByText(/Score :/)).toBeNull();
  expect(screen.queryByRole('header', { name: 'Corrections' })).toBeNull();
  await press('Terminer l’examen');
  expect(await screen.findByText('Score : 30/40')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Corrections' })).toBeTruthy();
  for (const question of fullQuestions())
    expect(screen.getByText(question.explanation)).toBeTruthy();
  expect(await lessonProgressStore.readXp()).toMatchObject({ total: 0 });
  expect(await lessonProgressStore.read('acr-images-tags')).toBe(false);
  await press('Retour au cours');
  expect(screen.getByText('Progression : 0/28 leçons terminées')).toBeTruthy();
});

test('examen complet redémarre hors ligne à dix heures quinze avec quarante-cinq minutes et termine une seule fois à onze heures', async () => {
  await openExam(true);
  await press('Commencer avec chrono');
  expect(await screen.findByText('Temps restant : 60:00')).toBeTruthy();
  await fullAnswer(0);
  await cleanup();
  time('10:15');
  await openExam(true);
  expect(await screen.findByText('Temps restant : 45:00')).toBeTruthy();
  expect(
    screen.getAllByRole('radio')[
      fullQuestions()[0].options.findIndex(
        (option) => option.id === fullQuestions()[0].correctOptionId,
      )
    ],
  ).toBeChecked();
  await cleanup();
  time('11:00');
  await openExam(true);
  expect(await screen.findByText('Score : 1/40')).toBeTruthy();
  const result = mockExamRecords.get('@beCertified/ai-200-full-mock/v1');
  await cleanup();
  await openExam(true);
  expect(await screen.findByText('Score : 1/40')).toBeTruthy();
  expect(mockExamRecords.get('@beCertified/ai-200-full-mock/v1')).toBe(result);
});

test('examen complet sans chrono reste modifiable après une heure et préserve la tentative courte historique', async () => {
  await openExam();
  await press('Commencer sans chrono');
  await answer(1, correct[0]);
  const short = mockExamRecords.get('@beCertified/ai-200-mock/v1');
  await cleanup();
  await openExam(true);
  await press('Commencer sans chrono');
  await fullAnswer(0, false);
  await cleanup();
  time('11:01');
  await openExam(true);
  expect(screen.queryByText(/Score :/)).toBeNull();
  await fullAnswer(0);
  await press('Terminer l’examen');
  expect(await screen.findByText('Score : 1/40')).toBeTruthy();
  expect(mockExamRecords.get('@beCertified/ai-200-mock/v1')).toBe(short);
  await cleanup();
  await openExam();
  expect(screen.queryByText(/Score :/)).toBeNull();
  expect(screen.getAllByRole('radio')[correct[0]]).toBeChecked();
});

test.each(['départ', 'réponse', 'résultat', 'échéance'])(
  'examen complet échec de sauvegarde %s conserve état accepté et permet réessayer',
  async (stage) => {
    await openExam(true);
    if (stage !== 'départ')
      await press(
        stage === 'échéance'
          ? 'Commencer avec chrono'
          : 'Commencer sans chrono',
      );
    if (stage === 'résultat' || stage === 'échéance') await fullAnswer(0);
    const previous = mockExamRecords.get('@beCertified/ai-200-full-mock/v1');
    mockExamWriteFails = true;
    if (stage === 'départ') await press('Commencer sans chrono');
    if (stage === 'réponse')
      await fireEvent.press(screen.getAllByRole('radio')[0]);
    if (stage === 'résultat') await press('Terminer l’examen');
    if (stage === 'échéance') {
      await cleanup();
      time('11:01');
      await openExam(true);
    }
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(mockExamRecords.get('@beCertified/ai-200-full-mock/v1')).toBe(
      previous,
    );
    expect(screen.queryByText(/Score :/)).toBeNull();
    if (stage === 'échéance')
      expect(screen.queryByRole('radio', { disabled: false })).toBeNull();
    mockExamWriteFails = false;
    await press('Réessayer');
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    if (stage === 'résultat' || stage === 'échéance')
      expect(await screen.findByText('Score : 1/40')).toBeTruthy();
    else {
      expect(screen.getAllByRole('radio')).toHaveLength(
        fullQuestions().reduce(
          (total, question) => total + question.options.length,
          0,
        ),
      );
      if (stage === 'réponse')
        expect(screen.getAllByRole('radio')[0]).toBeChecked();
    }
  },
);
