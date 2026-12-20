import { beforeEach, afterEach, expect, jest, test } from '@jest/globals';
import {
  cleanup,
  act,
  fireEvent,
  renderRouter,
  screen,
  waitFor,
} from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import Downloads from '../src/app/explore';
import { lessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import { recordLessonQuizResult } from '../src/application/learning/record-lesson-quiz-result.use-case';

const mockRecords = new Map<string, string>();
let mockOnline = false;
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockRecords.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      mockRecords.set(key, value);
    },
    removeItem: async (key: string) => {
      mockRecords.delete(key);
    },
  },
}));
beforeEach(() => {
  mockRecords.clear();
  mockOnline = false;
  process.env.EXPO_PUBLIC_CONTENT_ORIGIN = 'https://content.becertified.test';
  globalThis.fetch = async (url) => {
    if (!mockOnline) throw new Error('Offline');
    if (
      url !==
      'https://content.becertified.test/courses/claude-architect.fr.json'
    )
      throw new Error('Unknown course');
    return {
      ok: true,
      json: async () => require('../public/courses/claude-architect.fr.json'),
    } as Response;
  };
});
afterEach(cleanup);

test('quiz Claude et cours complet attribuent XP une fois sans modifier progression AI-200', async () => {
  const { lessons } = require('../public/courses/claude-architect.fr.json');
  await lessonProgressStore.complete('acr-images-tags');
  expect(await lessonProgressStore.readXp()).toMatchObject({ total: 0 });
  const first = lessons[0];
  const answers = first.quiz.questions.map(
    (question: { correctOptionId: string }) => question.correctOptionId,
  );
  expect(
    await recordLessonQuizResult(
      first.id,
      first.quiz,
      answers,
      lessonProgressStore,
    ),
  ).toMatchObject({ validated: true, xp: { total: 10, gain: 10 } });
  expect(
    await recordLessonQuizResult(
      first.id,
      first.quiz,
      answers,
      lessonProgressStore,
    ),
  ).toMatchObject({ xp: { total: 10, gain: 0 } });
  for (const lesson of lessons.slice(1))
    await lessonProgressStore.complete(lesson.id);
  expect(await lessonProgressStore.readXp()).toMatchObject({
    total: 60,
    gain: 0,
  });
  expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
  expect(await lessonProgressStore.read('acr-cycle-publication')).toBe(false);
  expect(
    await lessonProgressStore.readMastery(
      lessons.map((lesson: { id: string }) => lesson.id),
    ),
  ).toMatchObject({ validated: 1, total: lessons.length });
});

test('parcours Claude téléchargé explicitement reste lisible après redémarrage hors ligne et mise à jour échouée', async () => {
  await renderRouter({ index: Lessons });
  await fireEvent.press(
    await screen.findByRole('button', {
      name: 'Voir les leçons du cours Claude Certified Architect – Professional',
    }),
  );
  expect(
    [...mockRecords.keys()].filter((key) => key.includes('course-download')),
  ).toHaveLength(0);
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Architecture de solutions' }),
  );
  const catalog = require('../src/infrastructure/learning/claude-architect-catalog.json');
  await fireEvent.press(await screen.findByText(catalog[0].title));
  expect(await screen.findByText('CONNEXION NÉCESSAIRE')).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Fermer la leçon' }),
  );
  mockOnline = true;
  await fireEvent.press(
    screen.getByRole('button', { name: 'Télécharger le cours en français' }),
  );
  await waitFor(() =>
    expect(
      [...mockRecords.keys()].filter((key) => key.includes('course-download')),
    ).toHaveLength(catalog.length),
  );
  await cleanup();
  mockOnline = false;
  await renderRouter({ index: Lessons });
  await fireEvent.press(
    await screen.findByRole('button', {
      name: 'Voir les leçons du cours Claude Certified Architect – Professional',
    }),
  );
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Architecture de solutions' }),
  );
  await fireEvent.press(await screen.findByText(catalog[0].title));
  await fireEvent(screen.getByLabelText('Contenu de la leçon'), 'layout', {
    nativeEvent: { layout: { height: 600, width: 350 } },
  });
  await fireEvent(
    screen.getByLabelText('Contenu de la leçon'),
    'contentSizeChange',
    350,
    500,
  );
  expect(await screen.findByRole('button', { name: 'Quiz' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Quiz' }));
  expect(
    await screen.findByText(
      require('../public/courses/claude-architect.fr.json').lessons[0].quiz
        .questions[0].prompt,
    ),
  ).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Retour à la leçon' }),
  );
  await fireEvent.press(
    screen.getByRole('button', { name: 'Fermer la leçon' }),
  );
  await fireEvent.press(
    screen.getByRole('button', {
      name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
    }),
  );
  expect(
    await screen.findByText(
      'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
    ),
  ).toBeTruthy();
  await fireEvent.press(screen.getByText(catalog[0].title));
  await fireEvent(screen.getByLabelText('Contenu de la leçon'), 'layout', {
    nativeEvent: { layout: { height: 600, width: 350 } },
  });
  await fireEvent(
    screen.getByLabelText('Contenu de la leçon'),
    'contentSizeChange',
    350,
    500,
  );
  expect(await screen.findByRole('button', { name: 'Quiz' })).toBeTruthy();
});

test('lecture en ligne sans téléchargement et échec HTTP suivi de réessai', async () => {
  mockOnline = true;
  await renderRouter({ index: Lessons });
  await fireEvent.press(
    await screen.findByRole('button', {
      name: 'Voir les leçons du cours Claude Certified Architect – Professional',
    }),
  );
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Architecture de solutions' }),
  );
  const catalog = require('../src/infrastructure/learning/claude-architect-catalog.json');
  await fireEvent.press(await screen.findByText(catalog[0].title));
  expect(await screen.findByText(catalog[0].title)).toBeTruthy();
  expect(screen.getByLabelText('Contenu de la leçon')).toBeTruthy();
  expect(screen.queryByText('CONNEXION NÉCESSAIRE')).toBeNull();
  expect(
    [...mockRecords.keys()].filter((key) => key.includes('course-download')),
  ).toHaveLength(0);
  expect(await lessonProgressStore.readXp()).toMatchObject({ total: 0 });
  await fireEvent.press(
    screen.getByRole('button', { name: 'Fermer la leçon' }),
  );
  globalThis.fetch = async () => ({ ok: false, status: 404 }) as Response;
  await fireEvent.press(
    screen.getByRole('button', { name: 'Télécharger le cours en français' }),
  );
  expect(await screen.findByText('HTTP 404')).toBeTruthy();
  expect(
    [...mockRecords.keys()].filter((key) => key.includes('course-download')),
  ).toHaveLength(0);
  globalThis.fetch = async () =>
    ({
      ok: true,
      json: async () => require('../public/courses/claude-architect.fr.json'),
    }) as Response;
  await fireEvent.press(
    screen.getByRole('button', { name: 'Télécharger le cours en français' }),
  );
  await waitFor(() =>
    expect(
      [...mockRecords.keys()].filter((key) => key.includes('course-download')),
    ).toHaveLength(catalog.length),
  );
});

test('progression du téléchargement visible pendant récupération puis masquée après succès', async () => {
  await renderRouter({ index: Lessons });
  await fireEvent.press(
    await screen.findByRole('button', {
      name: 'Voir les leçons du cours Claude Certified Architect – Professional',
    }),
  );
  let finish!: (response: Response) => void;
  globalThis.fetch = () =>
    new Promise<Response>((resolve) => {
      finish = resolve;
    });
  await fireEvent.press(
    screen.getByRole('button', { name: 'Télécharger le cours en français' }),
  );
  expect(
    await screen.findByRole('progressbar', { name: 'Téléchargement du cours' }),
  ).toHaveProp('accessibilityValue', { min: 0, max: 39, now: 0 });
  expect(screen.getByText('0 / 39')).toBeTruthy();
  finish({
    ok: true,
    json: async () => require('../public/courses/claude-architect.fr.json'),
  } as Response);
  await waitFor(() =>
    expect(
      screen.queryByRole('progressbar', { name: 'Téléchargement du cours' }),
    ).toBeNull(),
  );
  expect(
    [...mockRecords.keys()].filter((key) => key.includes('course-download')),
  ).toHaveLength(39);
});

test('échec Claude retardé reste absent après passage au cours AI-200', async () => {
  await renderRouter({ index: Lessons });
  await fireEvent.press(
    await screen.findByRole('button', {
      name: 'Voir les leçons du cours Claude Certified Architect – Professional',
    }),
  );
  let reject!: (error: Error) => void;
  globalThis.fetch = () =>
    new Promise<Response>((_, fail) => {
      reject = fail;
    });
  await fireEvent.press(
    screen.getByRole('button', { name: 'Télécharger le cours en français' }),
  );
  expect(await screen.findByText('0 / 39')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Retour' }));
  await fireEvent.press(
    screen.getByRole('button', { name: 'Voir les leçons du cours AI-200' }),
  );
  expect(screen.queryByText('0 / 39')).toBeNull();
  await act(async () => {
    reject(new Error('Publication Claude indisponible'));
  });
  await waitFor(() => expect(screen.queryByText('Téléchargement…')).toBeNull());
  expect(screen.queryByText('Publication Claude indisponible')).toBeNull();
  expect(screen.queryByText(/Téléchargement interrompu/)).toBeNull();
});

test('English Claude download survives offline restart, failed update and language change without duplicate XP', async () => {
  mockRecords.set('@beCertified/language/v1', 'en');
  const publication = require('../public/courses/claude-architect.en.json');
  globalThis.fetch = async (url) => {
    if (!mockOnline) throw new Error('Offline');
    if (
      url !==
      'https://content.becertified.test/courses/claude-architect.en.json'
    )
      throw new Error('Unknown course');
    return { ok: true, json: async () => publication } as Response;
  };
  await lessonProgressStore.complete('acr-images-tags');
  await lessonProgressStore.complete(publication.lessons[0].id);
  const before = await lessonProgressStore.readXp();
  await renderRouter({ index: Lessons });
  const enter = async () => {
    await fireEvent.press(
      await screen.findByRole('button', {
        name: 'View lessons for Claude Certified Architect – Professional',
      }),
    );
    await fireEvent.press(
      await screen.findByRole('button', {
        name: 'Solution design and architecture',
      }),
    );
  };
  await enter();
  expect(
    screen.getByRole('button', {
      name: 'Developer productivity and operational enablement',
    }),
  ).toBeTruthy();
  expect(
    [...mockRecords.keys()].filter((key) => key.includes('course-download')),
  ).toHaveLength(0);
  mockOnline = true;
  await fireEvent.press(
    screen.getByRole('button', { name: 'Download the course in English' }),
  );
  await waitFor(() =>
    expect(
      [...mockRecords.keys()].filter((key) => key.includes('course-download')),
    ).toHaveLength(39),
  );
  await cleanup();
  mockOnline = false;
  await renderRouter(
    { index: Lessons, explore: Downloads },
    { initialUrl: '/explore' },
  );
  const englishCatalog = require('../src/components/learning/claude-architect-catalog.en.json');
  expect(await screen.findByText(englishCatalog[0].title)).toBeTruthy();
  await cleanup();
  await renderRouter({ index: Lessons });
  await enter();
  const catalog = require('../src/components/learning/claude-architect-catalog.en.json');
  await fireEvent.press(screen.getByText(catalog[0].title));
  const content = screen.getByLabelText('Lesson content');
  await fireEvent(content, 'layout', {
    nativeEvent: { layout: { height: 600, width: 350 } },
  });
  await fireEvent(content, 'contentSizeChange', 350, 500);
  await fireEvent.press(screen.getByRole('button', { name: 'Quiz' }));
  expect(
    await screen.findByText(publication.lessons[0].quiz.questions[0].prompt),
  ).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Return to lesson' }),
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Close lesson' }));
  await fireEvent.press(
    screen.getByRole('button', {
      name: 'Course available offline. Update the course in English',
    }),
  );
  expect(await screen.findByText('Offline')).toBeTruthy();
  await fireEvent.press(screen.getByText(catalog[0].title));
  expect(screen.getByLabelText('Lesson content')).toBeTruthy();
  expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
  expect(await lessonProgressStore.read(publication.lessons[0].id)).toBe(true);
  expect((await lessonProgressStore.readXp()).total).toBe(before.total);
  await cleanup();
  mockRecords.set('@beCertified/language/v1', 'fr');
  await renderRouter({ index: Lessons });
  expect(
    await screen.findByRole('button', {
      name: 'Voir les leçons du cours Claude Certified Architect – Professional',
    }),
  ).toBeTruthy();
  expect(await lessonProgressStore.read(publication.lessons[0].id)).toBe(true);
  expect((await lessonProgressStore.readXp()).total).toBe(before.total);
});
