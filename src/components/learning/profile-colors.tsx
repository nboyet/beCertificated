import { useDarkMode } from '@/hooks/use-dark-mode';
import { useCSSVariable } from 'uniwind';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import type { ProfileColors as Profile } from '@/application/learning/read-profile-colors.use-case';
import type { ProfileColor } from '@/domain/learning/entities/learning-progress';

export function ProfileColors({
  profile,
  saving,
  error,
  equip,
}: {
  profile: Profile;
  saving: boolean;
  error: boolean;
  equip: (color: ProfileColor) => Promise<void>;
}) {
  const dark = useDarkMode();
  const colors = dark
    ? { neutral: '#B0BFD5', blue: '#91B6FF', gold: '#F3D178' }
    : { neutral: '#536563', blue: '#175CD3', gold: '#856000' };
  const { t } = useLanguage();
  const border = String(useCSSVariable('--color-border'));
  const secondary = String(useCSSVariable('--color-secondary'));

  return (
    <View className="gap-[8px]">
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: colors[profile.selected] }}
      >
        {t.equippedColor(t.profileColorNames[profile.selected])}
      </Text>
      <View className="flex-row flex-wrap gap-[12px]">
        {(['neutral', 'blue', 'gold'] as const).map((color) => {
          const unlocked = profile.unlocked.includes(color);
          return (
            <Pressable
              key={color}
              accessibilityRole="button"
              accessibilityLabel={t.equipColor(t.profileColorNames[color])}
              disabled={saving || !unlocked}
              accessibilityState={{
                disabled: saving || !unlocked,
                selected: profile.selected === color,
                busy: saving,
              }}
              onPress={() => void equip(color)}
              className="min-h-[44px] justify-center rounded-[8px] border px-[12px]"
              style={{
                borderColor:
                  profile.selected === color ? colors[color] : border,
                backgroundColor:
                  profile.selected === color ? secondary : 'transparent',
                opacity: unlocked ? 1 : 0.6,
              }}
            >
              <Text>
                {t.profileColorNames[color]}
                {unlocked ? '' : ` · ${color === 'blue' ? 100 : 200} XP`}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {saving && (
        <Text accessibilityLiveRegion="polite">{t.progressSaving}</Text>
      )}
      {error && <Text accessibilityRole="alert">{t.colorSaveError}</Text>}
    </View>
  );
}
