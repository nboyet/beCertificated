import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import type { LearningXp as Xp } from '@/application/learning/award-learning-xp.use-case';

export function LearningXp({ xp }: { xp: Xp }) {
  const { t } = useLanguage();
  return (
    <View accessibilityLiveRegion="polite" className="gap-[4px]">
      {xp.gain > 0 && (
        <Text className="text-[#08766F] font-bold">+{xp.gain} XP</Text>
      )}
      <Text>{t.xpTotal(xp.total)}</Text>
      <Text>{t.xpNext(xp.next)}</Text>
    </View>
  );
}
