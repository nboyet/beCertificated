import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { LessonProgressStore } from '@/application/learning/record-lesson-completion.use-case';
import { previewLessons } from './lesson-preview';

export function useCourseProgress(active: boolean, readerOpen: boolean, store: LessonProgressStore) {
  const [completed, setCompleted] = useState<string[] | null>(null);
  const [error, setError] = useState(false);
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++version.current;
    setCompleted(null);
    setError(false);
    try {
      const lessons = await Promise.all(previewLessons.map(async ({ id }) => (await store.read(id)) ? id : null));
      if (current === version.current) setCompleted(lessons.filter((id) => id !== null));
    } catch {
      if (current === version.current) setError(true);
    }
  }, [store]);
  useFocusEffect(useCallback(() => {
    if (active && !readerOpen) void refresh();
    return () => { version.current++; };
  }, [active, readerOpen, refresh]));
  return { completed, error, refresh };
}
