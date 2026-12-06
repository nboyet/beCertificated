import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { LessonProgressStore } from '@/application/learning/record-lesson-completion.use-case';
import { previewLessons } from './lesson-preview';
import type { LearningXp } from '@/application/learning/award-learning-xp.use-case';
import type { CourseMastery } from '@/application/learning/read-course-mastery.use-case';
import type { ProfileColors } from '@/application/learning/read-profile-colors.use-case';
import type { ProfileColor } from '@/domain/learning/entities/learning-progress';

export function useCourseProgress(
  active: boolean,
  readerOpen: boolean,
  store: LessonProgressStore,
  courseLessons: readonly { id: string }[] = previewLessons,
) {
  const [completed, setCompleted] = useState<string[] | null>(null);
  const [error, setError] = useState(false);
  const [xp, setXp] = useState<LearningXp | null>(null);
  const [mastery, setMastery] = useState<CourseMastery | null>(null);
  const [profile, setProfile] = useState<ProfileColors | null>(null);
  const [colorError, setColorError] = useState(false);
  const [colorSaving, setColorSaving] = useState(false);
  const selecting = useRef(false);
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++version.current;
    setCompleted(null);
    setXp(null);
    setMastery(null);
    setProfile(null);
    setColorError(false);
    setError(false);
    try {
      const lessons = await Promise.all(
        courseLessons.map(async ({ id }) =>
          (await store.read(id)) ? id : null,
        ),
      );
      const savedXp = await store.readXp();
      const savedMastery = await store.readMastery(
        courseLessons.map((lesson) => lesson.id),
      );
      const savedProfile = await store.readProfile();
      if (current === version.current) {
        setCompleted(lessons.filter((id) => id !== null));
        setXp(savedXp);
        setMastery(savedMastery);
        setProfile(savedProfile);
      }
    } catch {
      if (current === version.current) setError(true);
    }
  }, [store, courseLessons]);
  useFocusEffect(
    useCallback(() => {
      if (active && !readerOpen) void refresh();
      return () => {
        version.current++;
      };
    }, [active, readerOpen, refresh]),
  );
  async function equipColor(color: ProfileColor) {
    if (selecting.current) return;
    selecting.current = true;
    const current = version.current;
    setColorSaving(true);
    setColorError(false);
    try {
      const saved = await store.equipColor(color);
      if (current === version.current) setProfile(saved);
    } catch {
      if (current === version.current) setColorError(true);
    } finally {
      selecting.current = false;
      setColorSaving(false);
    }
  }
  return {
    completed,
    xp,
    mastery,
    profile,
    equipColor,
    colorError,
    colorSaving,
    error,
    refresh,
  };
}
