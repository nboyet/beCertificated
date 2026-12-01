import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { StudyGoals } from '../src/components/learning/study-goals';
import { lessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import { AppState, type AppStateStatus } from 'react-native';

let mockChange: (status: AppStateStatus) => void = () => {};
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
jest.mock('../src/i18n/language', () => ({
  useLanguage: () => ({ locale: 'fr' }),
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
jest.mock('expo-notifications', () => ({
  setNotificationHandler() {},
  async requestPermissionsAsync() {
    return { granted: false };
  },
}));
beforeEach(() => {
  mockRecords.clear();
  AppState.currentState = 'active';
});
afterEach(() => {
  jest.useRealTimers();
});

test('réglages ouverts passent au nouveau jour sans conserver objectif déjà atteint hier', async () => {
  jest.useFakeTimers({ doNotFake: ['queueMicrotask'] });
  jest.setSystemTime(new Date(2026, 11, 1, 23, 59, 59));
  await lessonProgressStore.setStudyGoal(5, new Date());
  await lessonProgressStore.recordStudyTime(new Date(), 300_000);
  const view = await render(<StudyGoals />);
  expect(screen.getByText('5 / 5 min · +20 XP ✓')).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(screen.getByText('0 / 5 min')).toBeTruthy();
  await view.unmount();
});

test('retour premier plan relit jour courant et progression sauvegardée ailleurs', async () => {
  jest.useFakeTimers({ doNotFake: ['queueMicrotask'] });
  jest.setSystemTime(new Date(2026, 11, 1, 10));
  await lessonProgressStore.setStudyGoal(15, new Date());
  const view = await render(<StudyGoals />);
  expect(screen.getByText('0 / 15 min')).toBeTruthy();
  AppState.currentState = 'background';
  await act(async () => {
    mockChange('background');
  });
  jest.setSystemTime(new Date(2026, 11, 2, 10));
  await lessonProgressStore.recordStudyTime(new Date(), 60_000);
  AppState.currentState = 'active';
  await act(async () => {
    mockChange('active');
  });
  expect(screen.getByText('1 / 15 min')).toBeTruthy();
  await view.unmount();
});

test('choix de quinze minutes retrouvé après remontage hors ligne', async () => {
  const view = await render(<StudyGoals />);
  await fireEvent.press(await screen.findByRole('button', { name: '15 min' }));
  expect(await screen.findByText('0 / 15 min')).toBeTruthy();
  await view.unmount();
  await render(<StudyGoals />);
  expect(await screen.findByText('0 / 15 min')).toBeTruthy();
});

test('refus de permission affiche message puis choix de trente minutes reste utilisable', async () => {
  await render(<StudyGoals />);
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Sauvegarder le rappel' }),
  );
  expect(
    await screen.findByText(
      'Notifications indisponibles ou refusées. Vous pouvez continuer à étudier.',
    ),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: '30 min' }));
  expect(await screen.findByText('0 / 30 min')).toBeTruthy();
});
