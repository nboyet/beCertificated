import { useDarkMode } from './use-dark-mode';

export function useColorScheme() {
  return useDarkMode() ? 'dark' : 'light';
}
