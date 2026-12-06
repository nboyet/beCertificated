import type {
  Lesson,
  LessonLocale,
} from '../../domain/learning/entities/lesson';
import { LessonDownloadStatus } from '../../domain/learning/value-objects/lesson-download';
import type { DownloadedLessonReader } from './open-downloaded-lesson.use-case';

export interface CourseAccessReader {
  listUnlockedLessonIds(courseId: string): Promise<readonly string[]>;
}

export interface LessonSource {
  fetch(lessonId: string, locale: LessonLocale): Promise<Lesson | undefined>;
}

export interface DownloadedLessonWriter {
  save(lesson: Lesson): Promise<boolean>;
}

export interface SaveCourseOfflineDependencies {
  readonly refresh?: boolean;
  readonly onProgress?: (progress: { saved: number; total: number }) => void;
  readonly access: CourseAccessReader;
  readonly source: LessonSource;
  readonly downloads: DownloadedLessonReader & DownloadedLessonWriter;
}

export type SaveCourseOfflineResult = {
  readonly status: 'saved' | 'interrupted';
};

export async function saveCourseOffline(
  courseId: string,
  locale: LessonLocale,
  dependencies: SaveCourseOfflineDependencies,
): Promise<SaveCourseOfflineResult> {
  const lessonIds = await dependencies.access.listUnlockedLessonIds(courseId);
  let saved = 0;
  const report = () =>
    dependencies.onProgress?.({ saved, total: lessonIds.length });
  report();
  for (const lessonId of lessonIds) {
    const download = await dependencies.downloads.read(lessonId, locale);
    if (
      !dependencies.refresh &&
      download.status === LessonDownloadStatus.Complete
    ) {
      saved++;
      report();
      continue;
    }

    let lesson: Lesson | undefined;
    try {
      lesson = await dependencies.source.fetch(lessonId, locale);
    } catch {
      return { status: 'interrupted' };
    }
    if (lesson?.id !== lessonId || lesson.locale !== locale) {
      return { status: 'interrupted' };
    }
    if (!(await dependencies.downloads.save(lesson)))
      return { status: 'interrupted' };
    saved++;
    report();
  }
  return { status: 'saved' };
}
