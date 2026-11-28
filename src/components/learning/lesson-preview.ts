import { lessonCodeBlocks } from './lesson-content';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CourseAccessReader, LessonSource, DownloadedLessonWriter } from '@/application/learning/save-course-offline.use-case';
import { lessonSchema } from '@/domain/learning/entities/lesson';
import type { DownloadedLessonReader } from '@/application/learning/open-downloaded-lesson.use-case';
import type { Lesson, LessonLocale } from '@/domain/learning/entities/lesson';
import { LessonDownloadStatus } from '@/domain/learning/value-objects/lesson-download';

export const previewLessonId = 'acr-images-tags';
export const previewCourseId = 'ai-200';
export const previewLessons = [
  { id: previewLessonId, title: 'Images et étiquettes dans Azure Container Registry' },
] as const;
export const unlockedIds: readonly string[] = previewLessons.map(lesson => lesson.id);
export const previewAccess: CourseAccessReader = {
  async listUnlockedLessonIds(courseId) {
    return courseId === previewCourseId ? unlockedIds : [];
  },
};
function approvedScreenshot(base64: string): boolean {
  if (base64.length !== 160264) return false;
  const bytes = Uint8Array.from(base64, character => character.charCodeAt(0));
  return bytesToHex(sha256(bytes)) ===
    'ff063f4c14bdcd49b93863ecd7fbfe37975e742db5720c1acdb0c24b5eae051c';
}
function validLesson(value: unknown): Lesson | undefined {
  const parsed = lessonSchema.safeParse(value);
  if (!parsed.success) return undefined;
  const lesson = parsed.data;
  const completeExamples = ['bash', 'powershell'].every(language => {
    const block = new RegExp('```' + language + '\\n([\\s\\S]*?)\\n```(?=\\n|$)', 'u').exec(lesson.content)?.[1];
    return block !== undefined && block.trim().length > 0 && !block.includes('```');
  });
  const screenshotMarkers = lesson.content.split(lessonCodeBlocks)
    .filter((_, index) => index % 2 === 0)
    .flatMap(block => block.split(/\n\n/u))
    .filter(paragraph => paragraph === '[[screenshot]]').length;
  return unlockedIds.includes(lesson.id) && lesson.locale === 'fr' &&
    lesson.content.trim().length > 0 && (!['2', '3', '4', '5', '6'].includes(lesson.version) || completeExamples) &&
    (!['3', '4', '5', '6'].includes(lesson.version) || (lesson.quiz !== undefined && lesson.quiz.questions.length === 3)) &&
    (!['4', '5', '6'].includes(lesson.version) || lesson.practice !== undefined) &&
    (!lesson.screenshot || approvedScreenshot(lesson.screenshot.pngBase64)) &&
    (lesson.version !== '6' || (lesson.screenshot !== undefined && screenshotMarkers === 1)) &&
    lesson.version.trim().length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(lesson.verifiedOn) &&
    lesson.sourceLinks.length > 0 && lesson.sourceLinks.every(link => {
      try {
        const url = new URL(link);
        return url.protocol === 'https:' && url.hostname === 'learn.microsoft.com' && !url.username && !url.password;
      } catch {
        return false;
      }
    })
    ? lesson : undefined;
}
export const previewSource: LessonSource = {
  async fetch(id, locale) {
    if (!unlockedIds.includes(id) || locale !== 'fr') return undefined;
    const configured = process.env.EXPO_PUBLIC_CONTENT_ORIGIN;
    const host = Constants.expoConfig?.hostUri;
    const origin = configured ?? (Platform.OS === 'web' ? window.location.origin : __DEV__ && host ? `http://${host}` : undefined);
    if (!origin) return undefined;
    try {
      if (configured && new URL(configured).protocol !== 'https:') return undefined;
      const response = await fetch(new URL('/courses/ai-200.fr.json', origin).href);
      if (!response.ok) return undefined;
      const payload: unknown = await response.json();
      if (!payload || typeof payload !== 'object' || !('lessons' in payload) || !Array.isArray(payload.lessons)) return undefined;
      const lessons = payload.lessons.map(validLesson);
      if (lessons.length !== unlockedIds.length || lessons.some(lesson => !lesson)) return undefined;
      return lessons.find(lesson => lesson?.id === id && lesson.locale === locale);
    } catch {
      return undefined;
    }
  },
};
const storagePrefix = '@beCertified/course-download/v1/';
const storageKey = (id: string, locale: LessonLocale) => `${storagePrefix}${encodeURIComponent(id)}/${locale}`;
export const previewDownloads: DownloadedLessonReader & DownloadedLessonWriter = {
  async read(id, locale) {
    const raw = await AsyncStorage.getItem(storageKey(id, locale));
    if (raw === null) return { status: LessonDownloadStatus.Missing };
    try {
      const lesson = validLesson(JSON.parse(raw));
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
      await AsyncStorage.setItem(storageKey(lesson.id, lesson.locale), JSON.stringify(parsed));
      return true;
    } catch {
      return false;
    }
  },
};
export async function listPreviewDownloads(): Promise<readonly Lesson[]> {
  const lessons: Lesson[] = [];
  for (const id of unlockedIds) {
    const download = await previewDownloads.read(id, 'fr');
    if (download.status === LessonDownloadStatus.Complete) lessons.push(download.lesson);
  }
  return lessons;
}
