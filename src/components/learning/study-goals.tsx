import { useEffect, useState } from 'react';
import { AppState, Platform, Pressable, TextInput, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import { lessonProgressStore } from '@/infrastructure/learning/lesson-progress-store';
import {
  readStudyReminder,
  saveStudyReminder,
} from '@/infrastructure/learning/study-reminders';
import type {
  readStudy,
  StudyGoal,
} from '@/application/learning/record-study-time.use-case';

export function StudyGoals() {
  const { locale } = useLanguage();
  const en = locale === 'en';
  const [study, setStudy] = useState<ReturnType<typeof readStudy> | null>(null);
  const [reminder, setReminder] = useState<string | null>(null);
  const [time, setTime] = useState('18:00');
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  async function load() {
    try {
      setStudy(await lessonProgressStore.readStudy(new Date()));
      const saved = await readStudyReminder();
      setReminder(saved);
      if (saved) setTime(saved);
    } catch {
      setMessage(
        en ? 'Unable to load. Retry.' : 'Lecture impossible. Réessayez.',
      );
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      clearTimeout(timer);
      const now = new Date();
      const midnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
      );
      timer = setTimeout(refresh, midnight.getTime() - now.getTime());
    }
    function refresh() {
      setStudy(null);
      void lessonProgressStore
        .readStudy(new Date())
        .then((saved) => {
          if (active) setStudy(saved);
        })
        .catch(() => {
          if (active)
            setMessage(
              en ? 'Unable to load. Retry.' : 'Lecture impossible. Réessayez.',
            );
        });
      schedule();
    }
    function visible() {
      if (!document.hidden && document.hasFocus()) refresh();
    }
    schedule();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') refresh();
    });
    if (Platform.OS === 'web') {
      document.addEventListener('visibilitychange', visible);
      window.addEventListener('focus', visible);
    }
    return () => {
      active = false;
      clearTimeout(timer);
      subscription.remove();
      if (Platform.OS === 'web') {
        document.removeEventListener('visibilitychange', visible);
        window.removeEventListener('focus', visible);
      }
    };
  }, [en]);
  async function choose(minutes: StudyGoal) {
    setSaving(true);
    try {
      setStudy(await lessonProgressStore.setStudyGoal(minutes, new Date()));
      setMessage(null);
    } catch {
      setMessage(
        en
          ? 'Save failed. Retry your choice.'
          : 'Sauvegarde impossible. Réessayez votre choix.',
      );
    } finally {
      setSaving(false);
    }
  }
  async function remind(value: string | null) {
    setSaving(true);
    try {
      const result = await saveStudyReminder(value);
      if (result === 'denied')
        setMessage(
          en
            ? 'Notifications unavailable or denied. You can keep studying.'
            : 'Notifications indisponibles ou refusées. Vous pouvez continuer à étudier.',
        );
      else {
        setReminder(value);
        setMessage(null);
      }
    } catch {
      setMessage(
        en
          ? 'Reminder not saved. Retry with HH:MM.'
          : 'Rappel non sauvegardé. Réessayez au format HH:MM.',
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <View className="gap-[8px]">
      <Text accessibilityRole="header">
        {en ? 'Daily study goal' : 'Objectif quotidien'}
      </Text>
      <Text>
        {en
          ? 'Lesson, quiz, mock or review in foreground. +20 XP once per day.'
          : 'Leçon, quiz, examen ou révision au premier plan. +20 XP une fois par jour.'}
      </Text>
      {study?.minutes === null && (
        <Text>
          {en
            ? 'Choose a goal to start tracking study time.'
            : 'Choisissez un objectif pour commencer le suivi du temps d’étude.'}
        </Text>
      )}
      <View className="flex-row gap-[12px]">
        {([5, 15, 30] as const).map((minutes) => (
          <Pressable
            key={minutes}
            accessibilityRole="button"
            accessibilityState={{
              selected: study?.minutes === minutes,
              disabled: saving,
            }}
            disabled={saving}
            onPress={() => void choose(minutes)}
            className="min-h-[44px] justify-center"
          >
            <Text>
              {minutes} min{study?.minutes === minutes ? ' ✓' : ''}
            </Text>
          </Pressable>
        ))}
      </View>
      {study && (
        <Text accessibilityLiveRegion="polite">
          {Math.floor(study.milliseconds / 60_000)} / {study.minutes ?? '—'} min
          {study.reached ? ' · +20 XP ✓' : ''}
        </Text>
      )}
      <Text>
        {en
          ? 'Optional daily reminder · local time HH:MM'
          : 'Rappel quotidien facultatif · heure locale HH:MM'}
      </Text>
      <TextInput
        accessibilityLabel={
          en ? 'Reminder time HH:MM' : 'Heure du rappel HH:MM'
        }
        value={time}
        onChangeText={setTime}
        editable={!saving}
        maxLength={5}
        style={{ minHeight: 44, borderWidth: 1, padding: 8 }}
      />
      <Pressable
        accessibilityRole="button"
        disabled={saving}
        onPress={() => void remind(time)}
        className="min-h-[44px] justify-center"
      >
        <Text>{en ? 'Save reminder' : 'Sauvegarder le rappel'}</Text>
      </Pressable>
      {reminder && (
        <>
          <Text>{reminder}</Text>
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={() => void remind(null)}
            className="min-h-[44px] justify-center"
          >
            <Text>{en ? 'Disable reminder' : 'Désactiver le rappel'}</Text>
          </Pressable>
        </>
      )}
      {message && <Text accessibilityRole="alert">{message}</Text>}
      {!study && (
        <Pressable
          accessibilityRole="button"
          onPress={() => void load()}
          className="min-h-[44px] justify-center"
        >
          <Text>{en ? 'Retry' : 'Réessayer'}</Text>
        </Pressable>
      )}
    </View>
  );
}
