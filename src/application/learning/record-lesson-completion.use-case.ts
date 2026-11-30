import type { LearningXp } from './award-learning-xp.use-case';

export interface LessonProgressStore {
  read(lessonId: string): Promise<boolean>;
  /** Persists one completion per stable lesson ID, including repeated calls. */
  complete(lessonId: string): Promise<LearningXp>;
  setCompleted(lessonId: string, completed: boolean): Promise<LearningXp>;
  finalizeQuiz(lessonId: string, completed: boolean): Promise<LearningXp>;
  readXp(): Promise<LearningXp>;
}

export async function recordLessonCompletion(
  lessonId: string,
  progress: LessonProgressStore,
): Promise<LearningXp> {
  return progress.complete(lessonId);
}
