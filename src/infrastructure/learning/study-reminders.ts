import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  changeStudyReminder,
  type StudyReminders,
} from '@/application/learning/change-study-reminder.use-case';

const identifier = 'becertified-daily-study';
const key = '@beCertified/study-reminder/v1';
export function initializeStudyNotifications() {
  if (Platform.OS !== 'web')
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
}
const reminders: StudyReminders = {
  async permission() {
    if (Platform.OS === 'web') return false;
    if (Platform.OS === 'android')
      await Notifications.setNotificationChannelAsync('study', {
        name: 'Étude',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    const permission = await Notifications.requestPermissionsAsync();
    return permission.granted;
  },
  async schedule(time) {
    const [hour, minute] = time.split(':').map(Number);
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: 'beCertified',
        body: 'Votre moment d’étude quotidien.',
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: 'study',
      },
    });
  },
  async cancel() {
    if (Platform.OS !== 'web')
      await Notifications.cancelScheduledNotificationAsync(identifier);
  },
};
export async function readStudyReminder() {
  const raw = await AsyncStorage.getItem(key);
  const time: unknown = raw === null ? null : JSON.parse(raw);
  if (
    time !== null &&
    (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
  )
    throw new Error('Invalid reminder time');
  return time;
}
export async function saveStudyReminder(time: string | null) {
  const previous = await readStudyReminder();
  try {
    return await changeStudyReminder(time, reminders, (value) =>
      AsyncStorage.setItem(key, JSON.stringify(value)),
    );
  } catch (error) {
    if (previous === null) await reminders.cancel();
    else await reminders.schedule(previous);
    throw error;
  }
}
