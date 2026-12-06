import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import type { LearningXp as Xp } from '@/application/learning/award-learning-xp.use-case';

export function LearningXp({ xp }: { xp: Xp }) {
  return (
    <View accessibilityLiveRegion="polite" className="gap-[4px]">
      {xp.gain > 0 && (
        <Text className="text-[#08766F] font-bold">+{xp.gain} XP</Text>
      )}
    </View>
  );
}
