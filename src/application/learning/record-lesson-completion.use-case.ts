import type { LearningXp } from './award-learning-xp.use-case';
import type { ProfileColor } from '../../domain/learning/entities/learning-progress';
import type { CourseMastery } from './read-course-mastery.use-case';
import type { ProfileColors } from './read-profile-colors.use-case';
import type { ReviewSeed } from './review-questions.use-case';

export interface LessonProgressStore {
  read(lessonId: string): Promise<boolean>;
  /** Persists one completion per stable lesson ID, including repeated calls. */
  complete(lessonId: string): Promise<LearningXp>;
  setCompleted(lessonId: string, completed: boolean): Promise<LearningXp>;
  finalizeQuiz(
    lessonId: string,
    completed: boolean,
    reviews?: readonly ReviewSeed[],
  ): Promise<LearningXp>;
  readXp(): Promise<LearningXp>;
  readMastery(quizIds: readonly string[]): Promise<CourseMastery>;
  readProfile(): Promise<ProfileColors>;
  equipColor(color: ProfileColor): Promise<ProfileColors>;
}

export async function recordLessonCompletion(
  lessonId: string,
  progress: LessonProgressStore,
): Promise<LearningXp> {
  return progress.complete(lessonId);
}
