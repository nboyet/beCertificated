import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { LessonProgressStore } from '@/application/learning/record-lesson-completion.use-case';
import { previewLessons } from './lesson-preview';
import type { LearningXp } from '@/application/learning/award-learning-xp.use-case';

export function useCourseProgress(active: boolean, readerOpen: boolean, store: LessonProgressStore) {
  const [completed, setCompleted] = useState<string[] | null>(null);
  const [error, setError] = useState(false);
  const [xp, setXp] = useState<LearningXp | null>(null);
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++version.current;
    setCompleted(null);
    setXp(null);
    setError(false);
    try {
      const lessons = await Promise.all(previewLessons.map(async ({ id }) => (await store.read(id)) ? id : null));
      const savedXp = await store.readXp();
      if (current === version.current) {
        setCompleted(lessons.filter((id) => id !== null));
        setXp(savedXp);
      }
    } catch {
      if (current === version.current) setError(true);
    }
  }, [store]);
  useFocusEffect(useCallback(() => {
    if (active && !readerOpen) void refresh();
    return () => { version.current++; };
  }, [active, readerOpen, refresh]));
  return { completed, xp, error, refresh };
}
