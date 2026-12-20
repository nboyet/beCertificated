import '../../global.css';

import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { useEffect } from 'react';
import { initializeStudyNotifications } from '@/infrastructure/learning/study-reminders';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { ReaderNavigationProvider } from '@/components/learning/reader-navigation';
import AppTabs from '@/components/app-tabs';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  useEffect(initializeStudyNotifications, []);
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <ReaderNavigationProvider>
        <AppTabs />
      </ReaderNavigationProvider>
    </ThemeProvider>
  );
}
