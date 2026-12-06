import AppTabs from '../src/components/app-tabs.web';
import Account from '../src/app/account';
import { router } from 'expo-router';
import { act } from 'expo-router/testing-library';
import { beforeEach, expect, jest, test } from '@jest/globals';
import {
  cleanup,
  fireEvent,
  screen,
  renderRouter,
} from 'expo-router/testing-library';
import catalog from '../src/infrastructure/learning/ai-200-catalog.json';
import Lessons from '../src/app/index';
import { lessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import { recordLessonQuizResult } from '../src/application/learning/record-lesson-quiz-result.use-case';
import { previewDownloads } from '../src/components/learning/lesson-preview';
import type { Lesson } from '../src/domain/learning/entities/lesson';

const publication: {
  lessons: Lesson[];
} = require('../public/courses/ai-200.fr.json');
const mockRecords = new Map<string, string>();
let mockWriteFailure = false;
let mockReadFailure = false;
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => {
      if (mockReadFailure && key.startsWith('@beCertified/lesson-progress/'))
        throw new Error('Read unavailable');
      return mockRecords.get(key) ?? null;
    },
    setItem: async (key: string, value: string) => {
      if (mockWriteFailure) throw new Error('Save unavailable');
      mockRecords.set(key, value);
    },
    removeItem: async (key: string) => {
      mockRecords.delete(key);
    },
  },
}));
const question = {
  id: 'daily-question',
  prompt: 'Daily question',
  options: [
    { id: 'yes', label: 'Yes' },
    { id: 'no', label: 'No' },
  ],
  correctOptionId: 'yes',
  explanation: 'Daily correction',
};
const seed = (locale: 'fr' | 'en' = 'fr') =>
  recordLessonQuizResult(
    publication.lessons[0].id,
    { revision: '1', questions: [question] },
    ['no'],
    lessonProgressStore,
    locale,
  );
beforeEach(async () => {
  await cleanup();
  mockRecords.clear();
  mockWriteFailure = false;
  mockReadFailure = false;
  globalThis.fetch = async () => {
    throw new Error('Offline');
  };
});
test('accueil démarre révision échue puis actualise retour sans crédit dupliqué après échec', async () => {
  await seed();
  await previewDownloads.save(publication.lessons[0]);
  const xp = await lessonProgressStore.readXp();
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Réviser une question' }),
  );
  await screen.findByText('Daily question');
  mockWriteFailure = true;
  await fireEvent.press(screen.getByRole('button', { name: 'Yes' }));
  await screen.findByText('Sauvegarde impossible. Réessayez.');
  expect(screen.queryByText('Daily correction')).toBeNull();
  mockWriteFailure = false;
  await fireEvent.press(screen.getByRole('button', { name: 'Yes' }));
  await screen.findByText('Daily correction');
  await fireEvent.press(
    screen.getByRole('button', { name: 'Retour aux leçons' }),
  );
  await screen.findByRole('button', {
    name: `Reprendre : ${catalog[0].title}`,
  });
  expect(await lessonProgressStore.readXp()).toEqual(xp);
  await cleanup();
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await screen.findByRole('button', {
    name: `Reprendre : ${catalog[0].title}`,
  });
  expect(
    screen.queryByRole('button', { name: 'Réviser une question' }),
  ).toBeNull();
}, 20000);
test('sans révision accueil reprend première leçon téléchargée non terminée après redémarrage hors ligne', async () => {
  for (const lesson of publication.lessons.slice(0, 3))
    await previewDownloads.save(lesson);
  await lessonProgressStore.complete(publication.lessons[0].id);
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await fireEvent.press(
    await screen.findByRole('button', {
      name: `Reprendre : ${catalog[1].title}`,
    }),
  );
  await screen.findByRole('button', { name: 'Fermer la leçon' });
  await fireEvent.press(
    screen.getByRole('button', { name: 'Fermer la leçon' }),
  );
  await lessonProgressStore.complete(publication.lessons[1].id);
  await cleanup();
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await screen.findByRole('button', {
    name: `Reprendre : ${catalog[2].title}`,
  });
}, 20000);
test('sans candidate accueil conserve cours et révisions', async () => {
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await screen.findByRole('button', {
    name: 'Voir les leçons du cours AI-200',
  });
  await screen.findByRole('button', { name: 'Révisions' });
  expect(screen.queryByRole('button', { name: /^Reprendre :/ })).toBeNull();
});
test('lecture impossible permet réessai sans suggérer progression inconnue', async () => {
  await seed();
  mockReadFailure = true;
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await screen.findByText(
    'Impossible de lire votre prochaine activité. Réessayez.',
  );
  expect(
    screen.queryByRole('button', { name: 'Réviser une question' }),
  ).toBeNull();
  mockReadFailure = false;
  await fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
  await screen.findByRole('button', { name: 'Réviser une question' });
});
test('accueil anglais utilise révisions de langue active puis retrouve français', async () => {
  await seed('fr');
  mockRecords.set('@beCertified/language/v1', 'en');
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await screen.findByRole('button', { name: 'Reviews' });
  expect(
    screen.queryByRole('button', { name: 'Review one question' }),
  ).toBeNull();
  await act(() => router.navigate('/account'));
  await fireEvent.press(screen.getByRole('button', { name: /^Language/ }));
  await fireEvent.press(screen.getByRole('button', { name: 'Français' }));
  await act(() => router.back());
  await screen.findByRole('button', { name: 'Réviser une question' });
  await act(() => router.navigate('/account'));
  await fireEvent.press(screen.getByRole('button', { name: /^Langue/ }));
  await fireEvent.press(screen.getByRole('button', { name: 'English' }));
  await act(() => router.back());
  await seed('en');
  expect(await lessonProgressStore.readReviews('en')).toHaveLength(1);
  await cleanup();
  await renderRouter({ _layout: AppTabs, index: Lessons, account: Account });
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Review one question' }),
  );
  await screen.findByText('Daily question');
}, 20000);
