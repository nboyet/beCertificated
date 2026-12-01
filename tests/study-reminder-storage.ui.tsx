import { beforeEach, expect, jest, test } from '@jest/globals';
import {
  readStudyReminder,
  saveStudyReminder,
} from '../src/infrastructure/learning/study-reminders';

let mockSaved: string | null = null;
let mockFails = false;
let mockGranted = true;
const mockScheduled = new Map<string, { hour: number; minute: number }>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    async getItem() {
      return mockSaved;
    },
    async setItem(_key: string, value: string) {
      if (mockFails) throw new Error('Storage unavailable');
      mockSaved = value;
    },
  },
}));
jest.mock('expo-notifications', () => ({
  setNotificationHandler() {},
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  AndroidImportance: { DEFAULT: 3 },
  async requestPermissionsAsync() {
    return { granted: mockGranted };
  },
  async setNotificationChannelAsync() {},
  async scheduleNotificationAsync(request: {
    identifier: string;
    trigger: { hour: number; minute: number };
  }) {
    mockScheduled.set(request.identifier, request.trigger);
  },
  async cancelScheduledNotificationAsync(identifier: string) {
    mockScheduled.delete(identifier);
  },
}));
beforeEach(() => {
  mockSaved = null;
  mockFails = false;
  mockGranted = true;
  mockScheduled.clear();
});

test('rappel sauvegardé est retrouvé et échec de changement conserve heure précédente', async () => {
  expect(await saveStudyReminder('18:30')).toBe('saved');
  expect(await readStudyReminder()).toBe('18:30');
  mockFails = true;
  await expect(saveStudyReminder('19:00')).rejects.toThrow(
    'Storage unavailable',
  );
  expect(await readStudyReminder()).toBe('18:30');
  expect([...mockScheduled.values()]).toEqual([
    expect.objectContaining({ hour: 18, minute: 30 }),
  ]);
});

test('refus conserve réglages, désactivation et nouvel essai restent utilisables', async () => {
  mockGranted = false;
  expect(await saveStudyReminder('18:30')).toBe('denied');
  expect(await readStudyReminder()).toBeNull();
  expect(mockScheduled.size).toBe(0);
  mockGranted = true;
  await saveStudyReminder('18:30');
  mockFails = true;
  await expect(saveStudyReminder(null)).rejects.toThrow('Storage unavailable');
  expect(await readStudyReminder()).toBe('18:30');
  mockFails = false;
  await saveStudyReminder(null);
  expect(await readStudyReminder()).toBeNull();
  expect(mockScheduled.size).toBe(0);
});
