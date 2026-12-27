import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { Uniwind } from 'uniwind';

const key = '@beCertified/theme/v1';
type Theme = 'light' | 'dark';
let theme: Theme = 'light';
let revision = 0;
let pending: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();
Uniwind.setTheme('light');
function publish(next: Theme) {
  theme = next;
  Uniwind.setTheme(next);
  listeners.forEach((listener) => listener());
}
export function useDarkMode(): boolean {
  const selected = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => theme,
    () => 'light' as const,
  );
  useEffect(() => {
    const current = revision;
    let active = true;
    void AsyncStorage.getItem(key)
      .then((value) => {
        if (active && current === revision)
          publish(value === 'dark' ? 'dark' : 'light');
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  return selected === 'dark';
}
export async function selectTheme(next: Theme) {
  const request = ++revision;
  const write = pending
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(key, next));
  pending = write;
  await write;
  if (request === revision) publish(next);
}
