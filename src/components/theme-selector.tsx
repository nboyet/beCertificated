import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import { selectTheme, useDarkMode } from '@/hooks/use-dark-mode';

export function ThemeSelector() {
  const dark = useDarkMode();
  const { t } = useLanguage();
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  return (
    <View className="gap-[12px]">
      <Text accessibilityRole="header" className="font-bold">
        {t.appearance}
      </Text>
      <View className="flex-row gap-[12px]">
        {(['light', 'dark'] as const).map((theme) => (
          <Pressable
            key={theme}
            accessibilityRole="button"
            accessibilityLabel={theme === 'dark' ? t.darkTheme : t.lightTheme}
            accessibilityState={{
              selected: dark === (theme === 'dark'),
              disabled: saving,
            }}
            disabled={saving}
            className="min-h-[44px] justify-center rounded-[8px] border border-border bg-secondary px-[16px]"
            onPress={() => {
              setFailed(false);
              setSaving(true);
              void selectTheme(theme)
                .catch(() => setFailed(true))
                .finally(() => setSaving(false));
            }}
          >
            <Text>
              {theme === 'dark' ? t.darkTheme : t.lightTheme}
              {dark === (theme === 'dark') ? ' ✓' : ''}
            </Text>
          </Pressable>
        ))}
      </View>
      {failed && <Text accessibilityRole="alert">{t.themeSaveError}</Text>}
    </View>
  );
}
