import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LessonProgressStore } from '@/application/learning/record-lesson-completion.use-case';

const storageKey = (id: string) => `@beCertified/lesson-progress/v1/${encodeURIComponent(id)}`;
const pendingCompletions = new Map<string, Promise<void>>();

function setCompleted(id: string, completed: boolean): Promise<void> {
  const write = (pendingCompletions.get(id) ?? Promise.resolve()).catch(() => undefined)
    .then(() => AsyncStorage.setItem(storageKey(id), completed ? 'completed' : 'incomplete'));
  pendingCompletions.set(id, write);
  void write.finally(() => {
    if (pendingCompletions.get(id) === write) pendingCompletions.delete(id);
  }).catch(() => undefined);
  return write;
}

export const lessonProgressStore: LessonProgressStore = {
  async read(id) {
    await pendingCompletions.get(id)?.catch(() => undefined);
    return (await AsyncStorage.getItem(storageKey(id))) === 'completed';
  },
  complete: id => setCompleted(id, true),
  setCompleted,
};
