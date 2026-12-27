import '../../global.css';

import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useDarkMode } from '@/hooks/use-dark-mode';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { initializeStudyNotifications } from '@/infrastructure/learning/study-reminders';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { ReaderNavigationProvider } from '@/components/learning/reader-navigation';
import AppTabs from '@/components/app-tabs';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  useEffect(initializeStudyNotifications, []);
  const dark = useDarkMode();
  return (
    <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <AnimatedSplashOverlay />
      <ReaderNavigationProvider>
        <AppTabs />
      </ReaderNavigationProvider>
    </ThemeProvider>
  );
}
