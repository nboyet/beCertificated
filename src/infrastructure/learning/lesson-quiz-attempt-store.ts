import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LessonQuiz } from '@/domain/learning/entities/lesson-quiz';
import {
  freshQuizAttempt, validQuizAttempt, type LessonQuizAttemptStore,
} from '@/application/learning/lesson-quiz-attempt';

const keyFor = (id: string, quiz: LessonQuiz) =>
  `@beCertified/lesson-quiz/v1/${encodeURIComponent(id)}/${encodeURIComponent(quiz.revision)}`;
const pending = new Map<string, Promise<unknown>>();

function serialized<T>(key: string, action: () => Promise<T>): Promise<T> {
  const result = (pending.get(key) ?? Promise.resolve()).catch(() => undefined).then(action);
  pending.set(key, result);
  void result.finally(() => {
    if (pending.get(key) === result) pending.delete(key);
  }).catch(() => undefined);
  return result;
}

async function read(key: string, quiz: LessonQuiz) {
  const raw = await AsyncStorage.getItem(key);
  return raw === null ? freshQuizAttempt() : validQuizAttempt(quiz, JSON.parse(raw));
}

export const lessonQuizAttemptStore: LessonQuizAttemptStore = {
  read(id, quiz) {
    const key = keyFor(id, quiz);
    return serialized(key, () => read(key, quiz));
  },
  update(id, quiz, transition) {
    const key = keyFor(id, quiz);
    return serialized(key, async () => {
      const previous = await read(key, quiz);
      const next = transition(previous);
      if (next === previous) return previous;
      const valid = validQuizAttempt(quiz, next);
      await AsyncStorage.setItem(key, JSON.stringify(valid));
      return valid;
    });
  },
};
