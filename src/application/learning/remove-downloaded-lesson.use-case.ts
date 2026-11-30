import type { LessonLocale } from '@/domain/learning/entities/lesson';

export interface DownloadedLessonRemover {
  remove(id: string, locale: LessonLocale): Promise<void>;
}

export async function removeDownloadedLesson(
  id: string,
  locale: LessonLocale,
  downloads: DownloadedLessonRemover,
): Promise<boolean> {
  try {
    await downloads.remove(id, locale);
    return true;
  } catch {
    return false;
  }
}
