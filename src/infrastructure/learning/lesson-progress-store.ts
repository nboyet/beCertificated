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
import { learningCourses } from './courses';
import {
  readStudy,
  recordStudyTime,
  type StudyProgressStore,
} from '@/application/learning/record-study-time.use-case';
import type { MockExamAttempt } from '@/domain/learning/entities/mock-exam';
import {
  answerQuestionReview,
  seedQuestionReviews,
  type QuestionReviewStore,
  type ReviewSeed,
} from '@/application/learning/review-questions.use-case';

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
  now: () => number = Date.now,
): LessonProgressStore &
  StudyProgressStore &
  QuestionReviewStore & {
    readMock(key: string): Promise<MockExamAttempt | null>;
    writeMock(
      key: string,
      attempt: MockExamAttempt,
      seeds: readonly ReviewSeed[],
    ): Promise<void>;
  } {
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
    reviews: readonly ReviewSeed[] = [],
  ): Promise<LearningXp> {
    const previous = await load();
    const earned = awardLearningXp(previous, courses);
    const next = awardLearningXp(
      {
        ...earned,
        reviews: seedQuestionReviews(previous.reviews, reviews, now()),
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
    readMock: (key) =>
      serialize(async () => (await readSnapshot()).mockAttempts[key] ?? null),
    writeMock: (key, attempt, seeds) =>
      serialize(async () => {
        const state = await readSnapshot();
        await storage.setItem(
          snapshotKey,
          JSON.stringify({
            ...state,
            mockAttempts: { ...state.mockAttempts, [key]: attempt },
            reviews: seedQuestionReviews(state.reviews, seeds, now()),
          }),
        );
      }),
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
    finalizeQuiz: (id, completed, reviews) =>
      serialize(() => save({ id, completed }, id, reviews)),
    readReviews: (locale) =>
      serialize(async () =>
        (await readSnapshot()).reviews.filter(
          (item) => item.locale === locale && item.due <= now(),
        ),
      ),
    answerReview: (id, answer) =>
      serialize(async () => {
        const state = await readSnapshot();
        const item = state.reviews.find((item) => item.id === id);
        if (!item) throw new Error('Review unavailable');
        const next = answerQuestionReview(item, answer, now());
        await storage.setItem(
          snapshotKey,
          JSON.stringify({
            ...state,
            reviews: state.reviews.map((item) =>
              item.id === id ? next : item,
            ),
          }),
        );
        return next;
      }),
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
    readStudy: (date) =>
      serialize(async () => readStudy(await readSnapshot(), date)),
    setStudyGoal: (minutes, date) =>
      serialize(async () => {
        if (![5, 15, 30].includes(minutes))
          throw new Error('Invalid study goal');
        const state = recordStudyTime(
          { ...(await readSnapshot()), studyGoal: minutes },
          date,
          0,
        );
        await storage.setItem(snapshotKey, JSON.stringify(state));
        return readStudy(state, date);
      }),
    recordStudyTime: (date, milliseconds) =>
      serialize(async () => {
        const state = recordStudyTime(await readSnapshot(), date, milliseconds);
        await storage.setItem(snapshotKey, JSON.stringify(state));
        return readStudy(state, date);
      }),
  };
}

export const lessonProgressStore = createLessonProgressStore(
  AsyncStorage,
  learningCourses.map((course) => ({
    id: course.id,
    lessonIds: course.lessons.map((lesson) => lesson.id),
  })),
);
