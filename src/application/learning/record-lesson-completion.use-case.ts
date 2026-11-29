export interface LessonProgressStore {
  read(lessonId: string): Promise<boolean>;
  /** Persists one completion per stable lesson ID, including repeated calls. */
  complete(lessonId: string): Promise<void>;
  setCompleted(lessonId: string, completed: boolean): Promise<void>;
}

export async function recordLessonCompletion(
  lessonId: string,
  progress: LessonProgressStore,
): Promise<void> {
  await progress.complete(lessonId);
}
