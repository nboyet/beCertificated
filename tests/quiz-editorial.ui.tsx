import { beforeEach, expect, jest, test } from '@jest/globals';
import type { Lesson } from '../src/domain/learning/entities/lesson';
import { saveCourseOffline } from '../src/application/learning/save-course-offline.use-case';
import { openDownloadedLesson } from '../src/application/learning/open-downloaded-lesson.use-case';
import { recordLessonQuizResult } from '../src/application/learning/record-lesson-quiz-result.use-case';
import { createLessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';
import {
  createPreviewSource,
  previewAccess,
  previewCourseId,
  previewDownloads,
} from '../src/components/learning/lesson-preview';

const publication: {
  lessons: Lesson[];
} = require('../public/courses/ai-200.fr.json');
const mockRecords = new Map<string, string>();
let mockFailure = '';
let updated = false;
const generic = 'Ce choix correspond au fonctionnement décrit dans la leçon.';
const storage = {
  getItem: async (key: string) => mockRecords.get(key) ?? null,
  setItem: async (key: string, value: string) => {
    if (mockFailure === 'storage') throw new Error('Storage unavailable');
    mockRecords.set(key, value);
  },
  removeItem: async (key: string) => {
    mockRecords.delete(key);
  },
};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockRecords.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      if (mockFailure === 'storage') throw new Error('Storage unavailable');
      mockRecords.set(key, value);
    },
    removeItem: async (key: string) => {
      mockRecords.delete(key);
    },
  },
}));
const download = (refresh = false) =>
  saveCourseOffline(previewCourseId, 'fr', {
    access: previewAccess,
    source: createPreviewSource(),
    downloads: previewDownloads,
    refresh,
  });
const progress = () => createLessonProgressStore(storage, []);
beforeEach(() => {
  mockRecords.clear();
  mockFailure = '';
  updated = false;
  process.env.EXPO_PUBLIC_CONTENT_ORIGIN = 'https://content.becertified.test';
  globalThis.fetch = async () => {
    if (mockFailure === 'network') throw new Error('Offline');
    const payload = JSON.parse(JSON.stringify(publication));
    if (!updated) {
      for (const lesson of payload.lessons.slice(1)) {
        lesson.version =
          lesson.id === 'app-configuration-parametres' ? '2' : '1';
        for (const question of lesson.quiz.questions) {
          if (
            lesson.id === 'app-configuration-parametres' &&
            question.id === 'question-1'
          )
            continue;
          question.explanation = `${question.options.find((option: { id: string }) => option.id === question.correctOptionId).label}. ${generic}`;
        }
      }
    }
    if (mockFailure === 'invalid')
      payload.lessons[1].quiz.questions[0].correctOptionId = 'absent';
    return new Response(JSON.stringify(payload));
  };
});

test('la publication française fournit des raisons propres aux 80 corrections et garde les identités de quiz', async () => {
  updated = true;
  expect(await download()).toEqual({ status: 'saved' });
  const explanations: string[] = [];
  for (const lesson of publication.lessons.slice(1)) {
    expect(
      await openDownloadedLesson(lesson.id, 'fr', previewDownloads),
    ).toEqual({ status: 'opened', lesson });
    expect(lesson.version).toBe(
      [
        'app-configuration-parametres',
        'kql-latence-erreurs',
        'postgresql-rag-recherche-filtree',
        'acr-tasks-construction',
        'container-apps-revisions',
        'cosmos-indexation-coherence-ru',
        'service-bus-traitement-fiabilite',
      ].includes(lesson.id)
        ? '3'
        : '2',
    );
    expect(lesson.quiz?.revision).toBe(
      lesson.id === 'app-configuration-parametres' ? '2' : '1',
    );
    expect(
      lesson.quiz?.questions.map(({ id, correctOptionId }) => [
        id,
        correctOptionId,
      ]),
    ).toEqual([
      ['question-1', 'option-1'],
      ['question-2', 'option-2'],
      ['question-3', 'option-3'],
    ]);
    for (const question of lesson.quiz!.questions) {
      if (
        lesson.id === 'app-configuration-parametres' &&
        question.id === 'question-1'
      )
        continue;
      expect(question.explanation).not.toContain(generic);
      expect(question.explanation.length).toBeGreaterThan(70);
      explanations.push(question.explanation);
    }
  }
  expect(explanations).toHaveLength(80);
  expect(new Set(explanations).size).toBe(80);
  const question = (id: string, index: number) =>
    publication.lessons.find((lesson) => lesson.id === id)!.quiz!.questions[
      index
    ];
  expect(question('acr-tasks-construction', 1).prompt).toContain(
    'extraction:20261129-a1b2c3 .',
  );
  expect(question('functions-configuration-deploiement', 1).prompt).toContain(
    'az functionapp config appsettings list',
  );
  expect(question('app-service-conteneur-configuration', 0).prompt).toContain(
    'App Service Linux',
  );
});

test.each(['network', 'invalid', 'storage'])(
  'mise à jour explicite : %s préserve copie et validation, nouvel essai lisible hors ligne',
  async (failure) => {
    expect(await download()).toEqual({ status: 'saved' });
    const lesson = publication.lessons[1];
    const quiz = lesson.quiz!;
    await recordLessonQuizResult(
      lesson.id,
      quiz,
      quiz.questions.map((question) => question.correctOptionId),
      progress(),
    );
    const previous = new Map(mockRecords);
    updated = true;
    mockFailure = failure;
    expect(await download(true)).toEqual({ status: 'interrupted' });
    expect(mockRecords).toEqual(previous);
    mockFailure = 'network';
    const old = await openDownloadedLesson(lesson.id, 'fr', previewDownloads);
    expect(old).toMatchObject({ status: 'opened', lesson: { version: '1' } });
    expect(await progress().read(lesson.id)).toBe(true);
    mockFailure = '';
    expect(await download(true)).toEqual({ status: 'saved' });
    mockFailure = 'network';
    expect(
      await openDownloadedLesson(lesson.id, 'fr', previewDownloads),
    ).toEqual({ status: 'opened', lesson });
    expect(await progress().read(lesson.id)).toBe(true);
    expect(await progress().readXp()).toMatchObject({ total: 10 });
    expect(await progress().readMastery([lesson.id])).toMatchObject({
      validated: 1,
    });
  },
);
