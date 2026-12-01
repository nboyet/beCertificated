export interface StudyReminders {
  permission(): Promise<boolean>;
  schedule(time: string): Promise<void>;
  cancel(): Promise<void>;
}
export async function changeStudyReminder(
  time: string | null,
  reminders: StudyReminders,
  save: (time: string | null) => Promise<void>,
): Promise<'saved' | 'denied'> {
  if (time !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    throw new Error('Invalid reminder time');
  if (time !== null && !(await reminders.permission())) return 'denied';
  if (time === null) await reminders.cancel();
  else await reminders.schedule(time);
  await save(time);
  return 'saved';
}
