import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MockExamStore } from '@/application/learning/run-mock-exam.use-case';

const key = '@beCertified/ai-200-mock/v1';
let pending: Promise<void> = Promise.resolve();

export const mockExamStore: MockExamStore = {
  async read() {
    await pending.catch(() => undefined);
    const stored = await AsyncStorage.getItem(key);
    return stored === null ? null : JSON.parse(stored);
  },
  write(attempt) {
    pending = pending.catch(() => undefined).then(() => AsyncStorage.setItem(key, JSON.stringify(attempt)));
    return pending;
  },
};
