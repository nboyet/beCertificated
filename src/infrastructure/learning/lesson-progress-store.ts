import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LessonProgressStore } from '@/application/learning/record-lesson-completion.use-case';

const storageKey = (id: string) => `@beCertified/lesson-progress/v1/${encodeURIComponent(id)}`;
const pendingCompletions = new Map<string, Promise<void>>();

export const lessonProgressStore: LessonProgressStore = {
  async read(id) {
    await pendingCompletions.get(id)?.catch(() => undefined);
    return (await AsyncStorage.getItem(storageKey(id))) === 'completed';
  },
  complete(id) {
    const pending = pendingCompletions.get(id);
    if (pending) return pending;
    const write = AsyncStorage.setItem(storageKey(id), 'completed').finally(() => pendingCompletions.delete(id));
    pendingCompletions.set(id, write);
    return write;
  },
};
