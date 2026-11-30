import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useLanguage } from '@/i18n/language';
import type { CourseMastery as Mastery } from '@/application/learning/read-course-mastery.use-case';

export function CourseMastery({ mastery }: { mastery: Mastery }) {
  const { t } = useLanguage();
  return (
    <View className="gap-[4px]">
      <Text accessibilityLiveRegion="polite">
        {t.courseMastery(mastery.validated, mastery.total, mastery.percent)}
      </Text>
      <Text>{t.masteryDisclaimer}</Text>
    </View>
  );
}
