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
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={t.courseMastery(
          mastery.validated,
          mastery.total,
          mastery.percent,
        )}
        accessibilityValue={{
          min: 0,
          max: mastery.total || 1,
          now: mastery.validated,
        }}
        className="h-[8px] rounded-full bg-[#E1E9DD] overflow-hidden"
      >
        <View
          style={{
            width: `${mastery.percent ?? 0}%`,
            height: '100%',
            backgroundColor: '#08766F',
          }}
        />
      </View>
      <Text className="text-[12px] text-[#657270]">{t.masteryDisclaimer}</Text>
    </View>
  );
}
