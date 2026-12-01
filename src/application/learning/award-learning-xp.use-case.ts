import type { LearningProgress } from '../../domain/learning/entities/learning-progress';

export type CourseLessons = {
  readonly id: string;
  readonly lessonIds: readonly string[];
};
export type LearningXp = {
  readonly total: number;
  readonly next: number;
  readonly gain: number;
};

export function learningXp(state: LearningProgress, gain = 0): LearningXp {
  const total =
    state.finalizedQuizzes.length * 10 +
    state.completedCourses.length * 50 +
    Object.values(state.studyDays ?? {}).filter((day) => day.reached).length *
      20;
  return { total, next: (Math.floor(total / 100) + 1) * 100, gain };
}

export function awardLearningXp(
  state: LearningProgress,
  courses: readonly CourseLessons[],
  quizId?: string,
): LearningProgress {
  return {
    ...state,
    finalizedQuizzes:
      quizId && !state.finalizedQuizzes.includes(quizId)
        ? [...state.finalizedQuizzes, quizId]
        : state.finalizedQuizzes,
    completedCourses: [
      ...new Set([
        ...state.completedCourses,
        ...courses
          .filter(
            (course) =>
              course.lessonIds.length > 0 &&
              course.lessonIds.every((id) => state.completed[id] === true),
          )
          .map((course) => course.id),
      ]),
    ],
  };
}
