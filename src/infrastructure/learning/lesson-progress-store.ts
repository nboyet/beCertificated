import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LessonProgressStore } from '@/application/learning/record-lesson-completion.use-case';
import {
  awardLearningXp,
  learningXp,
  type CourseLessons,
  type LearningXp,
} from '@/application/learning/award-learning-xp.use-case';
import {
  learningProgressSchema,
  profileColorSchema,
  type LearningProgress,
} from '@/domain/learning/entities/learning-progress';
import { readCourseMastery } from '@/application/learning/read-course-mastery.use-case';
import { readProfileColors } from '@/application/learning/read-profile-colors.use-case';
import { equipProfileColor } from '@/application/learning/equip-profile-color.use-case';
import catalog from './ai-200-catalog.json';

type ProgressStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};
const storageKey = (id: string) =>
  `@beCertified/lesson-progress/v1/${encodeURIComponent(id)}`;
const snapshotKey = '@beCertified/lesson-progress/v1/xp-snapshot';
const pendingWrites = new WeakMap<ProgressStorage, Promise<unknown>>();

export function createLessonProgressStore(
  storage: ProgressStorage,
  courses: readonly CourseLessons[],
): LessonProgressStore {
  function serialize<T>(operation: () => Promise<T>): Promise<T> {
    const write = (pendingWrites.get(storage) ?? Promise.resolve())
      .catch(() => undefined)
      .then(operation);
    pendingWrites.set(storage, write);
    void write
      .finally(() => {
        if (pendingWrites.get(storage) === write) pendingWrites.delete(storage);
      })
      .catch(() => undefined);
    return write;
  }
  async function readSnapshot(): Promise<LearningProgress> {
    const raw = await storage.getItem(snapshotKey);
    return learningProgressSchema.parse(
      raw === null
        ? { completed: {}, finalizedQuizzes: [], completedCourses: [] }
        : JSON.parse(raw),
    );
  }
  async function load(): Promise<LearningProgress> {
    const state = await readSnapshot();
    const legacy = await Promise.all(
      [...new Set(courses.flatMap((course) => course.lessonIds))]
        .filter((id) => !(id in state.completed))
        .map(
          async (id) =>
            [
              id,
              (await storage.getItem(storageKey(id))) === 'completed',
            ] as const,
        ),
    );
    return {
      ...state,
      completed: { ...Object.fromEntries(legacy), ...state.completed },
    };
  }
  async function save(
    completion?: { id: string; completed: boolean },
    quizId?: string,
  ): Promise<LearningXp> {
    const previous = await load();
    const earned = awardLearningXp(previous, courses);
    const next = awardLearningXp(
      {
        ...earned,
        completed: completion
          ? { ...previous.completed, [completion.id]: completion.completed }
          : previous.completed,
        validatedQuizzes:
          quizId && completion?.completed
            ? [...new Set([...previous.validatedQuizzes, quizId])]
            : previous.validatedQuizzes,
      },
      courses,
      quizId,
    );
    const gain = learningXp(next).total - learningXp(previous).total;
    if (completion || gain > 0)
      await storage.setItem(snapshotKey, JSON.stringify(next));
    return learningXp(next, gain);
  }
  return {
    read: (id) =>
      serialize(async () => {
        const state = await readSnapshot();
        return (
          state.completed[id] ??
          (await storage.getItem(storageKey(id))) === 'completed'
        );
      }),
    complete: (id) => serialize(() => save({ id, completed: true })),
    setCompleted: (id, completed) => serialize(() => save({ id, completed })),
    finalizeQuiz: (id, completed) =>
      serialize(() => save({ id, completed }, id)),
    readXp: () => serialize(() => save()),
    readMastery: (ids) =>
      serialize(async () =>
        readCourseMastery(ids, (await readSnapshot()).validatedQuizzes),
      ),
    readProfile: () =>
      serialize(async () => {
        const state = await readSnapshot();
        return readProfileColors(learningXp(state).total, state.profileColor);
      }),
    equipColor: (color) =>
      serialize(async () => {
        const selected = profileColorSchema.parse(color);
        const state = await readSnapshot();
        const profile = equipProfileColor(learningXp(state).total, selected);
        await storage.setItem(
          snapshotKey,
          JSON.stringify({ ...state, profileColor: selected }),
        );
        return profile;
      }),
  };
}

export const lessonProgressStore = createLessonProgressStore(AsyncStorage, [
  { id: 'ai-200', lessonIds: catalog.map((lesson) => lesson.id) },
]);
