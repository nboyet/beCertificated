import { expect, test } from '@jest/globals';
import { changeStudyReminder } from '../src/application/learning/change-study-reminder.use-case';

test('permission refusée conserve rappel précédent et laisse étude utilisable', async () => {
  let saved: string | null = null;
  const reminders = {
    async permission() {
      return false;
    },
    async schedule() {
      throw new Error('Should not schedule');
    },
    async cancel() {},
  };
  expect(
    await changeStudyReminder('18:30', reminders, async (value) => {
      saved = value;
    }),
  ).toBe('denied');
  expect(saved).toBeNull();
});

test('heure choisie puis désactivation restent disponibles hors ligne', async () => {
  let saved: string | null = null;
  let scheduled: string | null = null;
  const reminders = {
    async permission() {
      return true;
    },
    async schedule(time: string) {
      scheduled = time;
    },
    async cancel() {
      scheduled = null;
    },
  };
  const save = async (value: string | null) => {
    saved = value;
  };
  expect(await changeStudyReminder('18:30', reminders, save)).toBe('saved');
  expect({ saved, scheduled }).toEqual({ saved: '18:30', scheduled: '18:30' });
  expect(await changeStudyReminder(null, reminders, save)).toBe('saved');
  expect({ saved, scheduled }).toEqual({ saved: null, scheduled: null });
});
