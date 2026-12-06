import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import type { LessonLocale } from '@/domain/learning/entities/lesson';
import { learning as fr } from './fr/learning';
import { learning as en } from './en/learning';

const key = '@beCertified/language/v1';
let locale: LessonLocale = 'fr';
let revision = 0;
let pendingWrite: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();
function notify(next: LessonLocale) {
  locale = next;
  listeners.forEach((listener) => listener());
}
export function useLanguage() {
  const selected = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => locale,
    () => 'fr' as const,
  );
  useEffect(() => {
    const current = revision;
    let active = true;
    void AsyncStorage.getItem(key)
      .then((value) => {
        if (active && current === revision)
          notify(value === 'en' ? 'en' : 'fr');
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  async function select(next: LessonLocale) {
    const request = ++revision;
    const write = pendingWrite
      .catch(() => undefined)
      .then(() => AsyncStorage.setItem(key, next));
    pendingWrite = write;
    await write;
    if (request === revision) notify(next);
  }
  return { locale: selected, t: selected === 'en' ? en : fr, select };
}
export function LanguageSelector() {
  const { locale, select } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <View className="gap-[8px]">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          locale === 'fr' ? 'Langue · Français' : 'Language · English'
        }
        accessibilityState={{ expanded }}
        aria-expanded={expanded}
        onPress={() => setExpanded(!expanded)}
        className="min-h-[44px] flex-row items-center justify-between gap-[12px]"
      >
        <Text className="font-bold">
          {locale === 'fr' ? 'Langue' : 'Language'}
        </Text>
        <Text>{locale === 'fr' ? '🇫🇷 Français' : '🇬🇧 English'} ⌄</Text>
      </Pressable>
      {expanded && (
        <View>
          {(['fr', 'en'] as const).map((language) => (
            <Pressable
              key={language}
              accessibilityRole="button"
              accessibilityLabel={language === 'fr' ? 'Français' : 'English'}
              accessibilityState={{ selected: locale === language }}
              onPress={() => {
                setFailed(false);
                void select(language)
                  .then(() => setExpanded(false))
                  .catch(() => setFailed(true));
              }}
              className="min-h-[44px] justify-center"
            >
              <Text>{language === 'fr' ? '🇫🇷 Français' : '🇬🇧 English'}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {failed && (
        <Text accessibilityRole="alert">
          {locale === 'fr'
            ? 'Impossible d’enregistrer la langue. Réessayez.'
            : 'Unable to save the language. Try again.'}
        </Text>
      )}
    </View>
  );
}
