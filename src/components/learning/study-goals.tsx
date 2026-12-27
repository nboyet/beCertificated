import { useCSSVariable } from 'uniwind';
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

export function StudyGoals({ active = true }: { active?: boolean }) {
  const { locale } = useLanguage();
  const foreground = String(useCSSVariable('--color-foreground'));
  const border = String(useCSSVariable('--color-border'));
  const secondary = String(useCSSVariable('--color-secondary'));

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
    if (active) void load();
  }, [active]);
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
    <View className="gap-[12px]">
      <Text accessibilityRole="header" className="font-bold text-foreground">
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
      <View className="flex-row gap-[6px] rounded-[12px] bg-secondary p-[4px]">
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
            className="flex-1 min-h-[44px] items-center justify-center rounded-[8px]"
            style={{
              backgroundColor:
                study?.minutes === minutes ? secondary : 'transparent',
            }}
          >
            <Text>
              {minutes} min{study?.minutes === minutes ? ' ✓' : ''}
            </Text>
          </Pressable>
        ))}
      </View>
      {study && study.minutes !== null && (
        <Text accessibilityLiveRegion="polite">
          {Math.floor(study.milliseconds / 60_000)} / {study.minutes ?? '—'} min
          {study.reached ? ' · +20 XP ✓' : ''}
        </Text>
      )}
      <View className="border-t border-border pt-[20px] gap-[12px]">
        <Text accessibilityRole="header" className="font-bold">
          {en ? 'Reminders' : 'Rappels'}
        </Text>
        <Text>
          {en
            ? 'Optional daily reminder · local time HH:MM'
            : 'Rappel quotidien facultatif · heure locale HH:MM'}
        </Text>
        <View className="flex-row flex-wrap items-center gap-[12px]">
          <TextInput
            accessibilityLabel={
              en ? 'Reminder time HH:MM' : 'Heure du rappel HH:MM'
            }
            value={time}
            onChangeText={setTime}
            editable={!saving}
            maxLength={5}
            style={{
              width: 90,
              flexGrow: 0,
              flexShrink: 0,
              minHeight: 44,
              borderWidth: 1,
              borderColor: border,
              borderRadius: 8,
              padding: 12,
              color: foreground,
            }}
          />
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={() => void remind(time)}
            className="min-h-[44px] justify-center rounded-[8px] bg-secondary px-[12px]"
          >
            <Text>{en ? 'Save reminder' : 'Sauvegarder le rappel'}</Text>
          </Pressable>
        </View>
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
      </View>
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
