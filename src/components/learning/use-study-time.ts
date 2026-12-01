import { useCallback, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { lessonProgressStore } from '@/infrastructure/learning/lesson-progress-store';
import type { StudyProgressStore } from '@/application/learning/record-study-time.use-case';

const pendingStudy = new WeakMap<
  StudyProgressStore,
  {
    chunks: { date: Date; duration: number }[];
    pending: Promise<void>;
  }
>();

export function useStudyTime(
  enabled: boolean,
  store: StudyProgressStore = lessonProgressStore,
) {
  const [error, setError] = useState(false);
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      let eligible: boolean | null = null;
      let reading = false;
      let mounted = true;
      let active =
        AppState.currentState === 'active' &&
        (Platform.OS !== 'web' || (!document.hidden && document.hasFocus()));
      let previous = performance.now();
      const queue = pendingStudy.get(store) ?? {
        chunks: [],
        pending: Promise.resolve(),
      };
      pendingStudy.set(store, queue);
      function retry() {
        queue.pending = queue.pending.then(async () => {
          try {
            while (queue.chunks.length) {
              const chunk = queue.chunks[0];
              await store.recordStudyTime(chunk.date, chunk.duration);
              queue.chunks.shift();
            }
            if (mounted) setError(false);
          } catch {
            if (mounted) setError(true);
          }
        });
      }
      function readGoal() {
        if (reading) return;
        reading = true;
        void store
          .readStudy(new Date())
          .then((study) => {
            if (!mounted) return;
            eligible = study.minutes !== null;
            previous = performance.now();
            retry();
          })
          .catch(() => {
            if (mounted) setError(true);
          })
          .finally(() => {
            reading = false;
          });
      }
      readGoal();
      function sample() {
        const now = Date.now();
        const monotonic = performance.now();
        let start = now - Math.max(0, monotonic - previous);
        previous = monotonic;
        if (eligible === null) {
          if (active) readGoal();
          return;
        }
        if (!active || !eligible || now <= start) return;
        while (start < now) {
          const date = new Date(start);
          const midnight = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate() + 1,
          ).getTime();
          const end = Math.min(now, midnight);
          const duration = end - start;
          queue.chunks.push({ date, duration });
          start = end;
        }
        retry();
      }
      function visibility() {
        sample();
        active =
          AppState.currentState === 'active' &&
          (Platform.OS !== 'web' || (!document.hidden && document.hasFocus()));
        if (active && eligible === null) readGoal();
      }
      const timer = setInterval(sample, 1000);
      const subscription = AppState.addEventListener('change', visibility);
      if (Platform.OS === 'web') {
        document.addEventListener('visibilitychange', visibility);
        window.addEventListener('focus', visibility);
        window.addEventListener('blur', visibility);
      }
      return () => {
        sample();
        mounted = false;
        clearInterval(timer);
        subscription.remove();
        if (Platform.OS === 'web') {
          document.removeEventListener('visibilitychange', visibility);
          window.removeEventListener('focus', visibility);
          window.removeEventListener('blur', visibility);
        }
      };
    }, [enabled, store]),
  );
  return error;
}
