import AppTabs from '../src/components/app-tabs.web';
import { lessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import { beforeEach, expect, jest, test } from '@jest/globals';
import {
  act,
  cleanup,
  fireEvent,
  renderRouter,
  screen,
  waitFor,
} from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import Downloads from '../src/app/explore';
import Account from '../src/app/account';
import { router } from 'expo-router';
import { Linking } from 'react-native';

const mockRecords = new Map<string, string>();
let mockWritePause: ((key: string, value: string) => Promise<void>) | undefined;

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockRecords.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      await mockWritePause?.(key, value);
      mockRecords.set(key, value);
    },
    removeItem: async (key: string) => {
      mockRecords.delete(key);
    },
  },
}));

beforeEach(() => {
  mockRecords.clear();
  mockWritePause = undefined;
  process.env.EXPO_PUBLIC_CONTENT_ORIGIN = 'https://content.becertified.test';
  globalThis.fetch = async () => {
    throw new Error('Offline');
  };
});

let currentRoute: '/' | '/explore' | '/account' = '/';
async function openRoute(path: '/' | '/explore' | '/account' = '/') {
  currentRoute = path;
  await renderRouter(
    { _layout: AppTabs, index: Lessons, explore: Downloads, account: Account },
    { initialUrl: path },
  );
  await waitFor(() =>
    expect(
      screen.queryByText('Chargement des leçons enregistrées…'),
    ).toBeNull(),
  );
}

async function selectLanguage(language: 'Français' | 'English') {
  await act(() => router.navigate('/account'));
  await fireEvent.press(
    await screen.findByRole('button', { name: /langue|language/i }),
  );
  await fireEvent.press(screen.getByRole('button', { name: language }));
  await act(() => router.navigate(currentRoute));
}

test('première ouverture sans préférence utilise le français', async () => {
  await openRoute();
  expect(screen.getByRole('header', { name: 'Leçons' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /langue/i })).toBeNull();
  expect(
    screen.getByRole('button', { name: 'Voir les leçons du cours AI-200' }),
  ).toBeTruthy();
});

test('une validation acquise par quiz et une validation existante restent valides après changement de langue', async () => {
  const lessons = require('../public/courses/ai-200.fr.json').lessons;
  const lesson = lessons[0];
  mockRecords.set(
    `@beCertified/course-download/v1/${lesson.id}/fr`,
    JSON.stringify(lesson),
  );
  mockRecords.set(
    `@beCertified/lesson-progress/v1/${lessons[1].id}`,
    'completed',
  );
  await openRoute('/explore');
  await fireEvent.press(
    await screen.findByRole('button', {
      name: /Images et étiquettes dans Azure Container Registry, FR, disponible hors ligne/,
    }),
  );
  await screen.findByText('Identifiant : acr-images-tags');
  const content = screen.getByLabelText('Contenu de la leçon');
  await fireEvent(content, 'layout', {
    nativeEvent: { layout: { height: 600, width: 350 } },
  });
  await fireEvent(content, 'contentSizeChange', 350, 1200);
  await fireEvent.scroll(content, {
    nativeEvent: {
      contentOffset: { y: 600 },
      layoutMeasurement: { height: 600 },
      contentSize: { height: 1200 },
    },
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Quiz' }));
  for (const question of lesson.quiz.questions) {
    const answer = question.options.find(
      (option: { id: string }) => option.id === question.correctOptionId,
    );
    await fireEvent.press(
      await screen.findByRole('radio', { name: answer.label }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Suivant' }));
  }
  expect(await screen.findByText('Leçon terminée')).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Fermer la leçon' }),
  );
  await selectLanguage('English');
  await cleanup();
  await openRoute();
  await selectLanguage('Français');
  await fireEvent.press(
    screen.getByRole('button', { name: 'Voir les leçons du cours AI-200' }),
  );
  expect(
    await screen.findByText(
      `Progression : 2/${lessons.length} leçons terminées`,
    ),
  ).toBeTruthy();
  expect(await lessonProgressStore.read(lesson.id)).toBe(true);
  expect(
    mockRecords.get(`@beCertified/lesson-progress/v1/${lessons[1].id}`),
  ).toBe('completed');
});

test('le menu accessible affiche le drapeau et change immédiatement la langue dans les deux sens', async () => {
  await openRoute();
  await selectLanguage('Français');
  expect(screen.getByRole('header', { name: 'Leçons' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /langue/i })).toBeNull();
  await selectLanguage('English');
  expect(screen.getByRole('header', { name: 'Lessons' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /language/i })).toBeNull();
  await selectLanguage('Français');
  expect(screen.getByRole('header', { name: 'Leçons' })).toBeTruthy();
});

test('le choix anglais reste disponible hors ligne après remontage et navigation vers les téléchargements', async () => {
  await openRoute();
  await selectLanguage('English');
  await cleanup();
  await openRoute('/explore');
  expect(await screen.findByRole('header', { name: 'Downloads' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /language/i })).toBeNull();
});

test('changer de langue conserve les téléchargements et la progression puis retrouve la leçon française hors ligne', async () => {
  const lesson = require('../public/courses/ai-200.fr.json').lessons[0];
  const downloadKey = `@beCertified/course-download/v1/${lesson.id}/fr`;
  const progressKey = `@beCertified/lesson-progress/v1/${lesson.id}`;
  const downloaded = JSON.stringify(lesson);
  mockRecords.set(downloadKey, downloaded);
  mockRecords.set(progressKey, 'completed');
  await openRoute('/explore');
  await selectLanguage('Français');
  await selectLanguage('English');
  await cleanup();
  await openRoute('/explore');
  await selectLanguage('Français');
  await fireEvent.press(
    await screen.findByRole('button', {
      name: /Images et étiquettes dans Azure Container Registry, FR, disponible hors ligne/,
    }),
  );
  expect(
    (await screen.findAllByText(/monregistre.azurecr.io/)).length,
  ).toBeGreaterThan(0);
  expect(mockRecords.get(downloadKey)).toBe(downloaded);
  expect(mockRecords.get(progressKey)).toBe('completed');
});

test('une leçon française téléchargée ne se présente pas comme une traduction anglaise disponible', async () => {
  const lesson = require('../public/courses/ai-200.fr.json').lessons[0];
  mockRecords.set(
    `@beCertified/course-download/v1/${lesson.id}/fr`,
    JSON.stringify(lesson),
  );
  await openRoute();
  await selectLanguage('English');
  await fireEvent.press(screen.getByRole('button', { name: /AI-200/ }));
  expect(await screen.findByText(/unavailable|not available/i)).toBeTruthy();
  expect(
    screen.queryByRole('button', { name: /FR, disponible hors ligne/ }),
  ).toBeNull();
});

async function pressLanguageButton() {
  await act(() => router.navigate('/account'));
  await fireEvent.press(
    screen.getAllByRole('button', { name: /^(langue|language)/i }).at(-1)!,
  );
}

async function changeReaderLanguage(language: 'Français' | 'English') {
  await pressLanguageButton();
  await fireEvent.press(
    screen.getAllByRole('button', { name: language }).at(-1)!,
  );
  await act(() => router.navigate(currentRoute));
}

test('le dernier choix de langue reste sélectionné après une écriture antérieure retardée et un redémarrage', async () => {
  let release!: () => void;
  const pause = new Promise<void>((resolve) => {
    release = resolve;
  });
  mockWritePause = async (key, value) => {
    if (key === '@beCertified/language/v1' && value === 'en') await pause;
  };
  await openRoute();
  await pressLanguageButton();
  await fireEvent.press(screen.getByRole('button', { name: 'English' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Français' }));
  await act(async () => {
    release();
  });
  await act(() => router.navigate(currentRoute));
  await waitFor(() =>
    expect(screen.getByRole('header', { name: 'Leçons' })).toBeTruthy(),
  );
  await cleanup();
  await openRoute();
  expect(await screen.findByRole('header', { name: 'Leçons' })).toBeTruthy();
  expect(mockRecords.get('@beCertified/language/v1')).toBe('fr');
});

test('la leçon ouverte change de langue sans repli et replie les sources à chaque ouverture', async () => {
  const french = require('../public/courses/ai-200.fr.json').lessons[0];
  const english = require('../public/courses/ai-200.en.json').lessons[0];
  mockRecords.set(
    `@beCertified/course-download/v1/${french.id}/fr`,
    JSON.stringify(french),
  );
  mockRecords.set(
    `@beCertified/course-download/v1/${english.id}/en`,
    JSON.stringify(english),
  );
  await openRoute('/explore');
  await fireEvent.press(
    await screen.findByRole('button', { name: /Images et étiquettes.*FR/ }),
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Sources' }));
  expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
  await changeReaderLanguage('English');
  expect(await screen.findByText('Identifier: acr-images-tags')).toBeTruthy();
  expect(screen.queryAllByRole('link')).toHaveLength(0);
  expect(
    screen.getAllByText(english.content.split('\n\n')[0].replace(/^## /, ''))
      .length,
  ).toBeGreaterThan(0);
  mockRecords.delete(`@beCertified/course-download/v1/${english.id}/en`);
  await changeReaderLanguage('Français');
  expect(await screen.findByText('Identifiant : acr-images-tags')).toBeTruthy();
  expect(screen.queryAllByRole('link')).toHaveLength(0);
  await changeReaderLanguage('English');
  expect(
    await screen.findByText(/Connect to the Internet, then download/),
  ).toBeTruthy();
  expect(screen.queryByText('Identifiant : acr-images-tags')).toBeNull();
  await changeReaderLanguage('Français');
  expect(await screen.findByText('Identifiant : acr-images-tags')).toBeTruthy();
});

test('un téléchargement français retardé ne publie pas son erreur après le passage en anglais', async () => {
  let reject!: (error: Error) => void;
  globalThis.fetch = () =>
    new Promise((_resolve, rejectRequest) => {
      reject = rejectRequest;
    });
  await openRoute();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Voir les leçons du cours AI-200' }),
  );
  await fireEvent.press(
    screen.getByRole('button', { name: 'Télécharger le cours en français' }),
  );
  await waitFor(() => expect(reject).toBeDefined());
  await selectLanguage('English');
  await act(async () => {
    reject(new Error('Offline'));
  });
  await waitFor(() => expect(screen.queryByText('Downloading…')).toBeNull());
  expect(screen.queryByText(/Téléchargement interrompu/)).toBeNull();
  expect(
    screen.getByRole('header', { name: 'Your AI-200 learning path' }),
  ).toBeTruthy();
});

test('une source française retardée ne publie pas son erreur dans la leçon anglaise', async () => {
  const french = require('../public/courses/ai-200.fr.json').lessons[0];
  const english = require('../public/courses/ai-200.en.json').lessons[0];
  mockRecords.set(
    `@beCertified/course-download/v1/${french.id}/fr`,
    JSON.stringify(french),
  );
  mockRecords.set(
    `@beCertified/course-download/v1/${english.id}/en`,
    JSON.stringify(english),
  );
  let reject!: (error: Error) => void;
  const originalOpen = Linking.openURL;
  Linking.openURL = () =>
    new Promise((_resolve, rejectRequest) => {
      reject = rejectRequest;
    });
  try {
    await openRoute('/explore');
    await fireEvent.press(
      await screen.findByRole('button', { name: /Images et étiquettes.*FR/ }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Sources' }));
    await fireEvent.press(screen.getAllByRole('link')[0]);
    await changeReaderLanguage('English');
    await screen.findByText('Identifier: acr-images-tags');
    await fireEvent.press(screen.getByRole('button', { name: 'Sources' }));
    await act(async () => {
      reject(new Error('Offline'));
    });
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(screen.queryByText(/Impossible d’ouvrir la source/)).toBeNull();
  } finally {
    Linking.openURL = originalOpen;
  }
});

test('erreur téléchargement disparaît après changement langue et diagnostic suit anglais', async () => {
  process.env.EXPO_PUBLIC_CONTENT_ORIGIN = 'http://invalid.test';
  await openRoute();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Voir les leçons du cours AI-200' }),
  );
  await fireEvent.press(
    screen.getByRole('button', { name: 'Télécharger le cours en français' }),
  );
  expect(await screen.findByText('Adresse du contenu invalide.')).toBeTruthy();
  await selectLanguage('English');
  expect(screen.queryByText('Adresse du contenu invalide.')).toBeNull();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Download the course in English' }),
  );
  expect(await screen.findByText('Invalid content address.')).toBeTruthy();
});
