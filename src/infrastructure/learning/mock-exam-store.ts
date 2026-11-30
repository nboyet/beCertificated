import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MockExamStore } from '@/application/learning/run-mock-exam.use-case';

function createMockExamStore(key: string): MockExamStore {
  let pending: Promise<void> = Promise.resolve();
  return {
    async read() {
      await pending.catch(() => undefined);
      const stored = await AsyncStorage.getItem(key);
      return stored === null ? null : JSON.parse(stored);
    },
    write(attempt) {
      pending = pending
        .catch(() => undefined)
        .then(() => AsyncStorage.setItem(key, JSON.stringify(attempt)));
      return pending;
    },
  };
}

export const mockExamStore = createMockExamStore('@beCertified/ai-200-mock/v1');
export const fullMockExamStore = createMockExamStore(
  '@beCertified/ai-200-full-mock/v1',
);
