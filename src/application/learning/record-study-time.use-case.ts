import type { LearningProgress } from '../../domain/learning/entities/learning-progress';

export type StudyGoal = 5 | 15 | 30;
export interface StudyProgressStore {
  readStudy(date: Date): Promise<ReturnType<typeof readStudy>>;
  setStudyGoal(
    minutes: StudyGoal,
    date: Date,
  ): Promise<ReturnType<typeof readStudy>>;
  recordStudyTime(
    date: Date,
    milliseconds: number,
  ): Promise<ReturnType<typeof readStudy>>;
}
export function localStudyDay(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
export function readStudy(state: LearningProgress, date: Date) {
  return {
    minutes: state.studyGoal,
    ...(state.studyDays[localStudyDay(date)] ?? {
      milliseconds: 0,
      reached: false,
    }),
  };
}
export function recordStudyTime(
  state: LearningProgress,
  date: Date,
  milliseconds: number,
): LearningProgress {
  if (!Number.isFinite(milliseconds) || milliseconds < 0)
    throw new Error('Invalid study duration');
  if (state.studyGoal === null) return state;
  const day = readStudy(state, date);
  const total = day.milliseconds + milliseconds;
  return {
    ...state,
    studyDays: {
      ...state.studyDays,
      [localStudyDay(date)]: {
        milliseconds: total,
        reached:
          day.reached ||
          (day.minutes !== null && total >= day.minutes * 60_000),
      },
    },
  };
}
