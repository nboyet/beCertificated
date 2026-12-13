import {
  claudeCourse,
  learningCourses,
} from '@/infrastructure/learning/courses';
import catalog from '@/infrastructure/learning/ai-200-catalog.json';
import englishCatalog from './ai-200-catalog.en.json';
import englishClaudeCatalog from './claude-architect-catalog.en.json';
import type { DownloadedLessonRemover } from '@/application/learning/remove-downloaded-lesson.use-case';
import { lessonCodeBlocks } from './lesson-content';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  CourseAccessReader,
  LessonSource,
  DownloadedLessonWriter,
} from '@/application/learning/save-course-offline.use-case';
import { lessonSchema } from '@/domain/learning/entities/lesson';
import type { DownloadedLessonReader } from '@/application/learning/open-downloaded-lesson.use-case';
import type { Lesson, LessonLocale } from '@/domain/learning/entities/lesson';
import { LessonDownloadStatus } from '@/domain/learning/value-objects/lesson-download';

export const previewLessonId = 'acr-images-tags';
export const previewCourseId = 'ai-200';
export const previewLessons = catalog;
export const englishPreviewLessons = englishCatalog;
export const englishClaudeLessons = englishClaudeCatalog;
export const allEnglishLessons = [...englishCatalog, ...englishClaudeCatalog];
export const allPreviewLessons = [...catalog, ...claudeCourse.lessons];
const allLessonIds = allPreviewLessons.map((lesson) => lesson.id);
export const unlockedIds: readonly string[] = previewLessons.map(
  (lesson) => lesson.id,
);
export const previewAccess: CourseAccessReader = {
  async listUnlockedLessonIds(courseId) {
    return (
      learningCourses
        .find((course) => course.id === courseId)
        ?.lessons.map((lesson) => lesson.id) ?? []
    );
  },
};
function approvedScreenshot(base64: string): boolean {
  if (base64.length !== 160264) return false;
  const bytes = Uint8Array.from(base64, (character) => character.charCodeAt(0));
  return (
    bytesToHex(sha256(bytes)) ===
    'ff063f4c14bdcd49b93863ecd7fbfe37975e742db5720c1acdb0c24b5eae051c'
  );
}
function validLesson(value: unknown, stored = false): Lesson | undefined {
  const parsed = lessonSchema.safeParse(value);
  if (!parsed.success) return undefined;
  const lesson = parsed.data;
  const completeExamples = ['bash', 'powershell'].every((language) => {
    const block = new RegExp(
      '```' + language + '\\n([\\s\\S]*?)\\n```(?=\\n|$)',
      'u',
    ).exec(lesson.content)?.[1];
    return (
      block !== undefined && block.trim().length > 0 && !block.includes('```')
    );
  });
  const screenshotMarkers = lesson.content
    .split(lessonCodeBlocks)
    .filter((_, index) => index % 2 === 0)
    .flatMap((block) => block.split(/\n\n/u))
    .filter((paragraph) => paragraph === '[[screenshot]]').length;
  const acr = lesson.id === previewLessonId;
  const predictableFences = lesson.content
    .split(lessonCodeBlocks)
    .every((block, index) =>
      index % 2 === 1
        ? /^```[a-z][a-z0-9-]*\n(?:(?!```)[\s\S])+\n```$/u.test(block)
        : !block.includes('```'),
    );
  return allLessonIds.includes(lesson.id) &&
    (lesson.locale === 'fr' || lesson.locale === 'en') &&
    lesson.content.trim().length > 0 &&
    (acr || predictableFences) &&
    (stored ||
      lesson.id !== 'postgresql-rag-recherche-filtree' ||
      lesson.version !== (lesson.locale === 'fr' ? '3' : '2') ||
      lesson.pgvectorPractice !== undefined) &&
    (lesson.id !== 'kql-latence-erreurs' ||
      lesson.version !== (lesson.locale === 'fr' ? '3' : '2') ||
      lesson.kqlPractice !== undefined) &&
    (!acr ||
      !['2', '3', '4', '5', '6', '7'].includes(lesson.version) ||
      completeExamples) &&
    ((acr && !['3', '4', '5', '6', '7'].includes(lesson.version)) ||
      (lesson.quiz !== undefined && lesson.quiz.questions.length === 3)) &&
    (!acr ||
      !['4', '5', '6', '7'].includes(lesson.version) ||
      lesson.practice !== undefined) &&
    (!lesson.screenshot || approvedScreenshot(lesson.screenshot.pngBase64)) &&
    (!acr ||
      !['6', '7'].includes(lesson.version) ||
      (lesson.screenshot !== undefined && screenshotMarkers === 1)) &&
    lesson.version.trim().length > 0 &&
    /^\d{4}-\d{2}-\d{2}$/.test(lesson.verifiedOn) &&
    lesson.sourceLinks.length > 0 &&
    lesson.sourceLinks.every((link) => {
      try {
        const url = new URL(link);
        return (
          url.protocol === 'https:' &&
          (catalog.some((entry) => entry.id === lesson.id)
            ? url.hostname === 'learn.microsoft.com'
            : [
                'platform.claude.com',
                'docs.anthropic.com',
                'code.claude.com',
                'www.anthropic.com',
                'privacy.anthropic.com',
                'owasp.org',
                'modelcontextprotocol.io',
                'cc.sj-cdn.net',
              ].includes(url.hostname)) &&
          !url.username &&
          !url.password
        );
      } catch {
        return false;
      }
    })
    ? lesson
    : undefined;
}
export function createPreviewSource(courseId = previewCourseId): LessonSource {
  const ids =
    learningCourses
      .find((course) => course.id === courseId)
      ?.lessons.map((lesson) => lesson.id) ?? [];
  const publications = new Map<
    LessonLocale,
    Promise<readonly Lesson[] | undefined>
  >();
  async function load(
    locale: LessonLocale,
  ): Promise<readonly Lesson[] | undefined> {
    const message = (fr: string, en: string) => (locale === 'fr' ? fr : en);
    const configured = process.env.EXPO_PUBLIC_CONTENT_ORIGIN;
    const host = Constants.expoConfig?.hostUri;
    const origin =
      configured ??
      (Platform.OS === 'web'
        ? window.location.origin
        : __DEV__ && host
          ? `http://${host}`
          : undefined);
    if (!origin)
      throw new Error(
        message(
          'Adresse du contenu indisponible.',
          'Content address unavailable.',
        ),
      );
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (configured && new URL(configured).protocol !== 'https:')
        throw new Error(
          message('Adresse du contenu invalide.', 'Invalid content address.'),
        );
      return await Promise.race([
        (async () => {
          const response = await fetch(
            new URL(
              `courses/${courseId}.${locale}.json`,
              `${origin.replace(/\/$/u, '')}/`,
            ).href,
            { signal: controller.signal },
          );
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const payload: unknown = await response.json();
          if (
            !payload ||
            typeof payload !== 'object' ||
            !('lessons' in payload) ||
            !Array.isArray(payload.lessons)
          )
            throw new Error(
              message('Contenu du cours invalide.', 'Invalid course content.'),
            );
          const lessons = payload.lessons.map((lesson) => validLesson(lesson));
          if (
            lessons.length !== ids.length ||
            !lessons.every(
              (lesson): lesson is Lesson => lesson !== undefined,
            ) ||
            new Set(lessons.map((lesson) => lesson.id)).size !== ids.length ||
            lessons.some(
              (lesson) => lesson.locale !== locale || !ids.includes(lesson.id),
            )
          )
            throw new Error(
              message(
                'Contenu du cours incompatible.',
                'Incompatible course content.',
              ),
            );
          return lessons;
        })(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(
              new Error(
                message(
                  'Délai dépassé (10 secondes).',
                  'Request timed out (10 seconds).',
                ),
              ),
            );
            controller.abort();
          }, 10_000);
        }),
      ]);
    } catch (error) {
      throw error instanceof Error
        ? error
        : new Error(
            message(
              'Connexion au contenu impossible.',
              'Cannot connect to course content.',
            ),
          );
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    async fetch(id, locale) {
      if (!ids.includes(id)) return undefined;
      if (!publications.has(locale)) publications.set(locale, load(locale));
      return (await publications.get(locale))?.find(
        (lesson) => lesson.id === id && lesson.locale === locale,
      );
    },
  };
}
const storagePrefix = '@beCertified/course-download/v1/';
const storageKey = (id: string, locale: LessonLocale) =>
  `${storagePrefix}${encodeURIComponent(id)}/${locale}`;
export const previewDownloads: DownloadedLessonReader &
  DownloadedLessonWriter &
  DownloadedLessonRemover = {
  async remove(id, locale) {
    await AsyncStorage.removeItem(storageKey(id, locale));
  },
  async read(id, locale) {
    const raw = await AsyncStorage.getItem(storageKey(id, locale));
    if (raw === null) return { status: LessonDownloadStatus.Missing };
    try {
      const lesson = validLesson(JSON.parse(raw), true);
      if (lesson && lesson.id === id && lesson.locale === locale) {
        return { status: LessonDownloadStatus.Complete, lesson };
      }
    } catch {
      // Invalid stored content is unavailable.
    }
    return { status: LessonDownloadStatus.Incomplete };
  },
  async save(lesson) {
    try {
      const parsed = validLesson(lesson);
      if (!parsed) return false;
      await AsyncStorage.setItem(
        storageKey(lesson.id, lesson.locale),
        JSON.stringify(parsed),
      );
      return true;
    } catch {
      return false;
    }
  },
};
export async function listPreviewDownloads(
  locale?: LessonLocale,
): Promise<readonly Lesson[]> {
  const lessons: Lesson[] = [];
  for (const language of locale ? [locale] : (['fr', 'en'] as const)) {
    for (const id of allLessonIds) {
      const download = await previewDownloads.read(id, language);
      if (download.status === LessonDownloadStatus.Complete)
        lessons.push(download.lesson);
    }
  }
  return lessons;
}
