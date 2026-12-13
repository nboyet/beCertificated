import { claudeCourse } from '@/infrastructure/learning/courses';
import { useLanguage } from '@/i18n/language';
import { useCallback, useEffect, useRef, useState } from 'react';
import { removeDownloadedLesson } from '@/application/learning/remove-downloaded-lesson.use-case';
import { useFocusEffect } from 'expo-router';
import { saveCourseOffline } from '@/application/learning/save-course-offline.use-case';
import { Linking } from 'react-native';
import {
  openDownloadedLesson,
  type OpenDownloadedLessonResult,
} from '@/application/learning/open-downloaded-lesson.use-case';
import type { Lesson, LessonLocale } from '@/domain/learning/entities/lesson';
import {
  listPreviewDownloads,
  previewAccess,
  previewCourseId,
  previewDownloads,
  previewLessons,
  allPreviewLessons,
  englishPreviewLessons,
  englishClaudeLessons,
  allEnglishLessons,
  createPreviewSource,
} from './lesson-preview';

export function useLearningScreen(
  downloads: boolean,
  courseId = previewCourseId,
) {
  const { t, locale } = useLanguage();
  const lessons =
    courseId === claudeCourse.id
      ? locale === 'en'
        ? englishClaudeLessons
        : claudeCourse.lessons
      : locale === 'en'
        ? englishPreviewLessons
        : previewLessons;
  const ids = lessons.map((lesson) => lesson.id);
  const [sourceError, setSourceError] = useState<string | null>(null);
  const [result, setResult] = useState<OpenDownloadedLessonResult | null>(null);
  const [saved, setSaved] = useState<readonly Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<{
    saved: number;
    total: number;
  } | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const currentLocale = useRef(locale);
  const currentCourse = useRef(courseId);
  const languageVersion = useRef(0);
  if (currentLocale.current !== locale || currentCourse.current !== courseId)
    languageVersion.current++;
  currentCourse.current = courseId;
  currentLocale.current = locale;
  const refreshVersion = useRef(0);
  const openVersion = useRef(0);
  const activeLesson = useRef<string | null>(null);
  const savePending = useRef(false);
  const refresh = useCallback(async () => {
    if (locale !== currentLocale.current) return;
    const version = ++refreshVersion.current;
    setLoading(true);
    try {
      const lessons = await listPreviewDownloads(locale);
      if (version === refreshVersion.current) {
        setSaved(lessons);
        setStorageError(null);
      }
    } catch {
      if (version === refreshVersion.current) {
        setSaved([]);
        setStorageError(t.savedLessonsReadError);
      }
    } finally {
      if (version === refreshVersion.current) setLoading(false);
    }
  }, [locale, t]);
  useFocusEffect(
    useCallback(() => {
      void refresh();
      return () => {
        refreshVersion.current++;
        openVersion.current++;
      };
    }, [refresh]),
  );
  async function open(id: string, language = locale) {
    activeLesson.current = id;
    const version = ++openVersion.current;
    setSourceError(null);
    try {
      let opened = await openDownloadedLesson(id, language, previewDownloads);
      if (opened.status === 'connection-required') {
        try {
          const lesson = await createPreviewSource(courseId).fetch(
            id,
            language,
          );
          if (lesson) opened = { status: 'opened', lesson };
        } catch {
          // Connection-required state also covers unavailable online content.
        }
      }
      if (version === openVersion.current) setResult(opened);
    } catch {
      if (version === openVersion.current) setStorageError(t.lessonReadError);
    }
  }
  async function remove(id: string, language: LessonLocale) {
    const removed = await removeDownloadedLesson(
      id,
      language,
      previewDownloads,
    );
    if (removed) {
      setSaved((previous) =>
        previous.filter(
          (lesson) => lesson.id !== id || lesson.locale !== language,
        ),
      );
      await refresh();
    }
    return removed;
  }
  async function save() {
    if (savePending.current) return;
    const language = languageVersion.current;
    savePending.current = true;
    setSaving(true);
    setDownloadProgress({ saved: 0, total: ids.length });
    setDownloadError(null);
    setStorageError(null);
    let reason: string | undefined;
    const source = createPreviewSource(courseId);
    try {
      const outcome = await saveCourseOffline(courseId, locale, {
        refresh: courseSaved,
        onProgress: (progress) => {
          if (language === languageVersion.current)
            setDownloadProgress(progress);
        },
        access: previewAccess,
        source: {
          async fetch(id, language) {
            try {
              return await source.fetch(id, language);
            } catch (error) {
              reason =
                error instanceof Error
                  ? error.message
                  : locale === 'fr'
                    ? 'Connexion au contenu impossible.'
                    : 'Cannot connect to course content.';
              return undefined;
            }
          },
        },
        downloads: previewDownloads,
      });
      await refresh();
      if (
        language === languageVersion.current &&
        outcome.status === 'interrupted'
      ) {
        setDownloadError(
          reason ??
            (locale === 'fr'
              ? 'Enregistrement local impossible.'
              : 'Cannot save lessons on this device.'),
        );
      }
    } catch (error) {
      await refresh();
      if (language === languageVersion.current)
        setDownloadError(
          error instanceof Error ? error.message : t.downloadInterrupted,
        );
    } finally {
      savePending.current = false;
      setSaving(false);
      setDownloadProgress(null);
    }
  }
  const courseSaved =
    !loading &&
    ids.every((id) =>
      saved.some((item) => item.id === id && item.locale === locale),
    );

  function closeReader() {
    activeLesson.current = null;
    openVersion.current++;
    setResult(null);
  }

  const rows = downloads
    ? saved.flatMap((lesson) => {
        const preview = (
          locale === 'en' ? allEnglishLessons : allPreviewLessons
        ).find((item) => item.id === lesson.id);
        return preview ? [{ ...preview, locale: lesson.locale }] : [];
      })
    : lessons.map((lesson) => ({ ...lesson, locale }));
  const lessonRows = rows.map((lesson) => ({
    ...lesson,
    locked: !downloads && !ids.includes(lesson.id),
    downloaded: saved.some(
      (item) => item.id === lesson.id && item.locale === lesson.locale,
    ),
  }));

  useEffect(() => {
    openVersion.current++;
    setResult(null);
    setSourceError(null);
    setStorageError(null);
    setDownloadError(null);
    setDownloadProgress(null);
    if (activeLesson.current) void open(activeLesson.current, locale);
  }, [locale, courseId]);

  async function openSource(link: string) {
    const language = languageVersion.current;
    const reader = openVersion.current;
    setSourceError(null);
    try {
      await Linking.openURL(link);
    } catch {
      if (
        language === languageVersion.current &&
        reader === openVersion.current
      )
        setSourceError(t.sourceOpenError);
    }
  }
  return {
    locale,
    sourceError,
    result,
    saved,
    loading,
    saving,
    storageError,
    downloadError,
    downloadProgress,
    refresh,
    open,
    save,
    remove,
    courseSaved,
    closeReader,
    rows: lessonRows,
    openSource,
  };
}
