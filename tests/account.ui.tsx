import { Uniwind } from 'uniwind';
import { lessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import { act } from 'expo-router/testing-library';
import { router } from 'expo-router';
import AppTabs from '../src/components/app-tabs.web';
import { beforeEach, expect, jest, test } from '@jest/globals';
import {
  cleanup,
  fireEvent,
  renderRouter,
  screen,
} from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import Downloads from '../src/app/explore';
let mockReadFailure = false;
let mockThemeWriteFailure = false;
const mockRecords = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => {
      if (mockReadFailure && key.includes('lesson-progress'))
        throw new Error('Unavailable');
      return mockRecords.get(key) ?? null;
    },
    setItem: async (key: string, value: string) => {
      if (mockThemeWriteFailure && key.includes('/theme/'))
        throw new Error('Storage unavailable');
      mockRecords.set(key, value);
    },
    removeItem: async (key: string) => {
      mockRecords.delete(key);
    },
  },
}));
beforeEach(() => {
  mockRecords.clear();
  mockReadFailure = false;
  mockThemeWriteFailure = false;
  globalThis.fetch = async () => {
    throw new Error('Offline');
  };
});
async function account() {
  const Account = require('../src/app/account').default;
  await renderRouter(
    { _layout: AppTabs, index: Lessons, explore: Downloads, account: Account },
    { initialUrl: '/account' },
  );
}
test('compte hors ligne conserve objectif langue et indicateurs distincts après redémarrage', async () => {
  await lessonProgressStore.finalizeQuiz('acr-images-tags', true);
  await account();
  expect(
    await screen.findByRole('header', { name: 'Mon compte' }),
  ).toBeTruthy();
  expect(await screen.findByLabelText('Total : 10 XP')).toBeTruthy();
  expect(screen.getByText(/Maîtrise.*1\//)).toBeTruthy();
  await fireEvent.press(await screen.findByRole('button', { name: '15 min' }));
  await fireEvent.press(screen.getByRole('button', { name: /^Langue/ }));
  await fireEvent.press(screen.getByRole('button', { name: 'English' }));
  await cleanup();
  await account();
  expect(
    await screen.findByRole('header', { name: 'My account' }),
  ).toBeTruthy();
  expect(await screen.findByRole('button', { name: '15 min ✓' })).toBeTruthy();
  expect(await screen.findByLabelText('Total: 10 XP')).toBeTruthy();
  expect(screen.getByText('Next milestone: 100 XP')).toBeTruthy();
  expect(screen.getByText(/Mastery.*1\/28/)).toBeTruthy();
});
test('leçons et téléchargements ne montrent ni réglages ni ancien badge', async () => {
  await renderRouter(
    { index: Lessons, explore: Downloads },
    { initialUrl: '/' },
  );
  expect(await screen.findByRole('header', { name: 'Leçons' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^Langue/ })).toBeNull();
  expect(screen.queryByText('ÉTUDE PERSONNELLE')).toBeNull();
  expect(screen.queryByText('Objectif quotidien')).toBeNull();
  await cleanup();
  await renderRouter(
    { index: Lessons, explore: Downloads },
    { initialUrl: '/explore' },
  );
  expect(
    await screen.findByRole('header', { name: 'Téléchargements' }),
  ).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^Langue/ })).toBeNull();
});

test('retour au compte actualise temps étude et un échec propose réessai sans faux total', async () => {
  await account();
  await fireEvent.press(await screen.findByRole('button', { name: '5 min' }));
  expect(await screen.findByText('0 / 5 min')).toBeTruthy();
  await act(() => router.navigate('/'));
  await lessonProgressStore.recordStudyTime(new Date(), 60_000);
  await act(() => router.navigate('/account'));
  expect(await screen.findByText('1 / 5 min')).toBeTruthy();
  await act(() => router.navigate('/'));
  mockReadFailure = true;
  await act(() => router.navigate('/account'));
  expect(
    await screen.findByText('Impossible de lire la progression. Réessayez.'),
  ).toBeTruthy();
  expect(screen.queryByLabelText('Total : 0 XP')).toBeNull();
  mockReadFailure = false;
  await fireEvent.press(
    screen.getByRole('button', {
      name: 'Réessayer la lecture de la progression',
    }),
  );
  expect(await screen.findByLabelText('Total : 0 XP')).toBeTruthy();
});

test('apparence claire initiale puis sombre persistante sans modifier progression ni langue', async () => {
  await lessonProgressStore.finalizeQuiz('acr-images-tags', true);
  await account();
  expect(
    await screen.findByRole('button', { name: 'Clair', selected: true }),
  ).toBeTruthy();
  const progress = [...mockRecords].filter(([key]) =>
    key.includes('lesson-progress'),
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Sombre' }));
  expect(
    await screen.findByRole('button', { name: 'Sombre', selected: true }),
  ).toBeTruthy();
  expect(Uniwind.currentTheme).toBe('dark');
  expect(mockRecords.get('@beCertified/theme/v1')).toBe('dark');
  await cleanup();
  await account();
  expect(
    await screen.findByRole('button', { name: 'Sombre', selected: true }),
  ).toBeTruthy();
  expect(Uniwind.currentTheme).toBe('dark');
  expect(mockRecords.get('@beCertified/theme/v1')).toBe('dark');
  expect(await screen.findByLabelText('Total : 10 XP')).toBeTruthy();
  expect(
    [...mockRecords].filter(([key]) => key.includes('lesson-progress')),
  ).toEqual(progress);
  await fireEvent.press(screen.getByRole('button', { name: /^Langue/ }));
  await fireEvent.press(screen.getByRole('button', { name: 'English' }));
  expect(
    await screen.findByRole('button', { name: 'Dark', selected: true }),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Light' }));
  await cleanup();
  await account();
  expect(
    await screen.findByRole('button', { name: 'Light', selected: true }),
  ).toBeTruthy();
});
test('échec de sauvegarde du thème conserve clair et permet nouvel essai', async () => {
  await account();
  await screen.findByRole('button', { name: 'Clair' });
  mockThemeWriteFailure = true;
  await fireEvent.press(screen.getByRole('button', { name: 'Sombre' }));
  expect(
    await screen.findByText('Impossible d’enregistrer le thème. Réessayez.'),
  ).toBeTruthy();
  expect(
    screen.getByRole('button', { name: 'Clair', selected: true }),
  ).toBeTruthy();
  mockThemeWriteFailure = false;
  await fireEvent.press(screen.getByRole('button', { name: 'Sombre' }));
  expect(
    await screen.findByRole('button', { name: 'Sombre', selected: true }),
  ).toBeTruthy();
  expect(Uniwind.currentTheme).toBe('dark');
  expect(mockRecords.get('@beCertified/theme/v1')).toBe('dark');
});

test('préférence sombre enregistrée restaure thème global après ouverture hors ligne', async () => {
  mockRecords.set('@beCertified/theme/v1', 'dark');
  await account();
  expect(
    await screen.findByRole('button', { name: 'Sombre', selected: true }),
  ).toBeTruthy();
  expect(Uniwind.currentTheme).toBe('dark');
});
