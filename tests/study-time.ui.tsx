import { QuestionReviews } from '../src/components/learning/question-reviews';
import { MockExam } from '../src/components/learning/mock-exam';
import {
  act,
  renderHook,
  render,
  screen,
  fireEvent,
} from '@testing-library/react-native';
import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { AppState, type AppStateStatus } from 'react-native';
import { useStudyTime } from '../src/components/learning/use-study-time';
import { createLessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';

jest.mock('expo-router', () => ({
  useFocusEffect: (callback: () => void) =>
    require('react').useEffect(callback, [callback]),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    async getItem(key: string) {
      return mockRecords.get(key) ?? null;
    },
    async setItem(key: string, value: string) {
      mockRecords.set(key, value);
    },
  },
}));
let mockChange: (status: AppStateStatus) => void;
jest.mock('react-native', () => {
  const actual = require('@jest/globals').jest.requireActual('react-native');
  Object.defineProperty(actual, 'AppState', {
    value: {
      currentState: 'active',
      addEventListener: (
        _type: string,
        callback: (status: AppStateStatus) => void,
      ) => {
        mockChange = callback;
        return { remove() {} };
      },
    },
    configurable: true,
  });
  return actual;
});
const mockRecords = new Map<string, string>();
let fails = false;
let readFails = false;
const storage = {
  async getItem(key: string) {
    if (readFails) throw new Error('Storage unavailable');
    return mockRecords.get(key) ?? null;
  },
  async setItem(key: string, value: string) {
    if (fails) throw new Error('Storage unavailable');
    mockRecords.set(key, value);
  },
};
let store = createLessonProgressStore(storage, []);
beforeEach(async () => {
  mockRecords.clear();
  fails = false;
  readFails = false;
  jest.useFakeTimers({ doNotFake: ['queueMicrotask'] });
  jest.setSystemTime(new Date(2026, 11, 1, 23, 59, 59));
  AppState.currentState = 'active';
  store = createLessonProgressStore(storage, []);
  await store.setStudyGoal(5, new Date());
});

test('lecture initiale refusée reprend suivi après récupération au prochain échantillon', async () => {
  readFails = true;
  const hook = await renderHook(() => useStudyTime(true, store));
  expect(hook.result.current).toBe(true);
  readFails = false;
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(await store.readStudy(new Date(2026, 11, 2))).toMatchObject({
    milliseconds: 1000,
  });
  expect(hook.result.current).toBe(false);
  await hook.unmount();
});

test('retour premier plan récupère lecture initiale et durées refusées avant fermeture', async () => {
  const first = await renderHook(() => useStudyTime(true, store));
  fails = true;
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  await first.unmount();
  fails = false;
  readFails = true;
  const second = await renderHook(() => useStudyTime(true, store));
  expect(second.result.current).toBe(true);
  AppState.currentState = 'background';
  await act(async () => {
    mockChange('background');
  });
  readFails = false;
  AppState.currentState = 'active';
  await act(async () => {
    mockChange('active');
  });
  expect(await store.readStudy(new Date(2026, 11, 1))).toMatchObject({
    milliseconds: 1000,
  });
  expect(second.result.current).toBe(false);
  await second.unmount();
});

test('durée refusée survit fermeture et arrière-plan puis réouverture réessaie sans doublon', async () => {
  const first = await renderHook(() => useStudyTime(true, store));
  fails = true;
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(first.result.current).toBe(true);
  await first.unmount();
  AppState.currentState = 'background';
  await act(async () => {
    jest.advanceTimersByTime(60_000);
  });
  fails = false;
  AppState.currentState = 'active';
  const second = await renderHook(() => useStudyTime(true, store));
  expect(await store.readStudy(new Date(2026, 11, 1))).toMatchObject({
    milliseconds: 1000,
  });
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(await store.readStudy(new Date(2026, 11, 2))).toMatchObject({
    milliseconds: 1000,
  });
  await second.unmount();
});

test('examen chargé ou en attente de démarrage ne compte pas puis tentative active compte', async () => {
  let release: (value: null) => void = () => {};
  const loading = new Promise<null>((resolve) => {
    release = resolve;
  });
  const view = await render(
    <MockExam
      store={{ read: () => loading, async write() {} }}
      questions={[]}
      close={() => {}}
    />,
  );
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(await store.readStudy(new Date(2026, 11, 1))).toMatchObject({
    milliseconds: 0,
  });
  await act(async () => {
    release(null);
  });
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(await store.readStudy(new Date(2026, 11, 2))).toMatchObject({
    milliseconds: 0,
  });
  await fireEvent.press(
    screen.getByRole('button', { name: 'Commencer sans chrono' }),
  );
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(await store.readStudy(new Date(2026, 11, 2))).toMatchObject({
    milliseconds: 1000,
  });
  await view.unmount();
});

test('écran erreur de chargement examen ne compte aucune étude', async () => {
  const view = await render(
    <MockExam
      store={{
        async read() {
          throw new Error('Storage unavailable');
        },
        async write() {},
      }}
      questions={[]}
      close={() => {}}
    />,
  );
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(await store.readStudy(new Date(2026, 11, 1))).toMatchObject({
    milliseconds: 0,
  });
  await view.unmount();
});
afterEach(() => {
  jest.useRealTimers();
});

test('révision affichée compte étude puis fermeture arrête durée sans consommer question', async () => {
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
  await store.finalizeQuiz('lesson', false, [
    { lessonId: 'lesson', locale: 'fr', question, correct: false },
  ]);
  const view = await render(
    <QuestionReviews store={store} openLesson={() => {}} close={() => {}} />,
  );
  expect(screen.getByText('Question')).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(await store.readStudy(new Date(2026, 11, 1))).toMatchObject({
    milliseconds: 1000,
  });
  expect(await store.readReviews('fr')).toHaveLength(1);
  await view.unmount();
  await act(async () => {
    jest.advanceTimersByTime(60_000);
  });
  expect(await store.readStudy(new Date(2026, 11, 2))).toMatchObject({
    milliseconds: 0,
  });
  expect(await store.readXp()).toMatchObject({ total: 10 });
});

test('avancer horloge civile ne crée aucune durée étudiée supplémentaire', async () => {
  const hook = await renderHook(() => useStudyTime(true, store));
  jest.setSystemTime(new Date(2026, 11, 2, 12));
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(await store.readStudy(new Date(2026, 11, 2))).toMatchObject({
    milliseconds: 1000,
  });
  await hook.unmount();
});

test('avant et après minuit sont sauvegardés dans leurs jours locaux respectifs', async () => {
  const hook = await renderHook(() => useStudyTime(true, store));
  await act(async () => {
    jest.advanceTimersByTime(2000);
  });
  expect(await store.readStudy(new Date(2026, 11, 1))).toMatchObject({
    milliseconds: 1000,
  });
  expect(await store.readStudy(new Date(2026, 11, 2))).toMatchObject({
    milliseconds: 1000,
  });
  await hook.unmount();
});

test('arrière-plan et écran non qualifiant ne consomment aucune durée', async () => {
  const hook = await renderHook(
    ({ enabled }: { enabled: boolean }) => useStudyTime(enabled, store),
    { initialProps: { enabled: true } },
  );
  await act(async () => {
    jest.advanceTimersByTime(1000);
    AppState.currentState = 'background';
    mockChange('background');
    jest.advanceTimersByTime(60_000);
  });
  expect(await store.readStudy(new Date(2026, 11, 2))).toMatchObject({
    milliseconds: 0,
  });
  await act(async () => {
    AppState.currentState = 'active';
    mockChange('active');
    jest.advanceTimersByTime(1000);
  });
  await hook.rerender({ enabled: false });
  await act(async () => {
    jest.advanceTimersByTime(60_000);
  });
  expect(await store.readStudy(new Date(2026, 11, 2))).toMatchObject({
    milliseconds: 1000,
  });
  await hook.unmount();
});

test('échec affiche erreur et nouvel essai récupère durée non sauvegardée', async () => {
  const hook = await renderHook(() => useStudyTime(true, store));
  fails = true;
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(hook.result.current).toBe(true);
  fails = false;
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(await store.readStudy(new Date(2026, 11, 1))).toMatchObject({
    milliseconds: 1000,
  });
  expect(hook.result.current).toBe(false);
  await hook.unmount();
});
