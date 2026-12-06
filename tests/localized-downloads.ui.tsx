import { beforeEach, expect, jest, test } from '@jest/globals';
import type {
  Lesson,
  LessonLocale,
} from '../src/domain/learning/entities/lesson';
import { saveCourseOffline } from '../src/application/learning/save-course-offline.use-case';
import { openDownloadedLesson } from '../src/application/learning/open-downloaded-lesson.use-case';
import {
  createPreviewSource,
  previewAccess,
  previewCourseId,
  previewDownloads,
  listPreviewDownloads,
} from '../src/components/learning/lesson-preview';

const mockRecords = new Map<string, string>();
let mockOnline = true;
let mockEnglishAvailable = true;
let mockDamage = '';
const french: {
  lessons: Lesson[];
} = require('../public/courses/ai-200.fr.json');
const english: { lessons: Lesson[] } = {
  lessons: french.lessons.map((lesson) => ({
    ...lesson,
    locale: 'en',
    content: `English localization fixture.\n\n${lesson.content}`,
  })),
};
const downloadKey = (id: string, locale: LessonLocale) =>
  `@beCertified/course-download/v1/${id}/${locale}`;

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
  mockOnline = true;
  mockEnglishAvailable = true;
  mockDamage = '';
  process.env.EXPO_PUBLIC_CONTENT_ORIGIN = 'https://content.becertified.test';
  globalThis.fetch = async (url) => {
    if (!mockOnline) throw new Error('Offline');
    if (
      url === 'https://content.becertified.test/courses/ai-200.en.json' &&
      !mockEnglishAvailable
    )
      return new Response('', { status: 404 });
    const publication = JSON.parse(
      JSON.stringify(
        url === 'https://content.becertified.test/courses/ai-200.en.json'
          ? english
          : french,
      ),
    );
    if (mockDamage === 'source')
      publication.lessons[0].sourceLinks = ['https://example.com/lesson'];
    if (mockDamage === 'quiz') delete publication.lessons[0].quiz;
    if (mockDamage === 'screenshot')
      publication.lessons[0].screenshot.pngBase64 =
        publication.lessons[0].screenshot.pngBase64.slice(0, -5) + 'AAAA=';
    return new Response(JSON.stringify(publication));
  };
});

async function download(locale: LessonLocale, refresh = false) {
  return saveCourseOffline(previewCourseId, locale, {
    access: previewAccess,
    source: createPreviewSource(),
    downloads: previewDownloads,
    refresh,
  });
}

test('télécharger en anglais conserve la copie française et permet de rouvrir les deux langues hors ligne', async () => {
  expect(await download('fr')).toEqual({ status: 'saved' });
  const frenchCopy = mockRecords.get(downloadKey(french.lessons[0].id, 'fr'));
  expect(await download('en')).toEqual({ status: 'saved' });
  mockOnline = false;
  for (const publication of [french, english]) {
    for (const lesson of publication.lessons) {
      expect(
        await openDownloadedLesson(lesson.id, lesson.locale, previewDownloads),
      ).toEqual({ status: 'opened', lesson });
    }
  }
  expect(mockRecords.get(downloadKey(french.lessons[0].id, 'fr'))).toBe(
    frenchCopy,
  );
  expect(await listPreviewDownloads()).toHaveLength(
    french.lessons.length + english.lessons.length,
  );
});

test('une publication anglaise absente reste indisponible sans utiliser la copie française', async () => {
  expect(await download('fr')).toEqual({ status: 'saved' });
  mockEnglishAvailable = false;
  expect(await download('en')).toEqual({ status: 'interrupted' });
  mockOnline = false;
  expect(
    await openDownloadedLesson(french.lessons[0].id, 'en', previewDownloads),
  ).toEqual({ status: 'connection-required' });
  expect(
    await openDownloadedLesson(french.lessons[0].id, 'fr', previewDownloads),
  ).toEqual({ status: 'opened', lesson: french.lessons[0] });
});

test.each(['source', 'quiz', 'screenshot'])(
  'mise à jour anglaise invalide (%s) conserve la dernière version lisible et la copie française',
  async (damage) => {
    expect(await download('fr')).toEqual({ status: 'saved' });
    expect(await download('en')).toEqual({ status: 'saved' });
    const previous = new Map(mockRecords);
    mockDamage = damage;
    expect(await download('en', true)).toEqual({ status: 'interrupted' });
    expect(mockRecords).toEqual(previous);
    mockOnline = false;
    for (const lesson of [english.lessons[0], french.lessons[0]]) {
      expect(
        await openDownloadedLesson(lesson.id, lesson.locale, previewDownloads),
      ).toEqual({ status: 'opened', lesson });
    }
  },
);

test.each([
  'https://nboyet.github.io/beCertificated',
  'https://nboyet.github.io/beCertificated/',
])(
  'télécharger depuis une publication HTTPS sous un préfixe : %s',
  async (origin) => {
    process.env.EXPO_PUBLIC_CONTENT_ORIGIN = origin;
    globalThis.fetch = async (url) => {
      if (
        url !== 'https://nboyet.github.io/beCertificated/courses/ai-200.fr.json'
      )
        return new Response('', { status: 404 });
      return new Response(JSON.stringify(french));
    };
    expect(await download('fr')).toEqual({ status: 'saved' });
    mockOnline = false;
    expect(
      await openDownloadedLesson(french.lessons[0].id, 'fr', previewDownloads),
    ).toEqual({ status: 'opened', lesson: french.lessons[0] });
  },
);

test('AI-200 interrompt une publication sans réponse après dix secondes sans écriture tardive', async () => {
  jest.useFakeTimers();
  try {
    let finish!: (response: Response) => void;
    globalThis.fetch = () =>
      new Promise<Response>((resolve) => {
        finish = resolve;
      });
    let outcome: unknown;
    void download('fr').then((value) => {
      outcome = value;
    });
    await jest.advanceTimersByTimeAsync(10_000);
    expect(outcome).toEqual({ status: 'interrupted' });
    expect(mockRecords.size).toBe(0);
    finish(new Response(JSON.stringify(french)));
    await jest.advanceTimersByTimeAsync(0);
    expect(mockRecords.size).toBe(0);
  } finally {
    jest.useRealTimers();
  }
});

test('adresse de contenu absente sur natif donne un diagnostic explicite', async () => {
  delete process.env.EXPO_PUBLIC_CONTENT_ORIGIN;
  await expect(
    createPreviewSource().fetch(french.lessons[0].id, 'fr'),
  ).rejects.toThrow('Adresse du contenu indisponible.');
});
