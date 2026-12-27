import { useDarkMode } from '@/hooks/use-dark-mode';
import { useLanguage } from '@/i18n/language';
import { Text } from '@/components/ui/text';
import { Pressable, View } from 'react-native';

export function CourseHero({
  compact,
  open,
  title,
}: {
  compact: boolean;
  open: () => void;
  title?: string;
}) {
  const { t, locale } = useLanguage();
  const dark = useDarkMode();
  const claude = !!title;
  const ink = claude ? (dark ? '#F3C4AD' : '#693D2D') : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        title
          ? locale === 'fr'
            ? `Voir les leçons du cours ${title}`
            : `View lessons for ${title}`
          : t.viewCourse
      }
      onPress={open}
      style={{
        flex: compact ? undefined : 1,
        minWidth: 0,
        backgroundColor: claude ? (dark ? '#3A2925' : '#F5E6DA') : '#2454D1',
        borderRadius: 22,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          padding: compact ? 18 : 26,
          minHeight: compact ? 270 : 338,
          justifyContent: 'space-between',
        }}
      >
        <View className="flex-row justify-between items-center">
          <Text
            style={{ color: ink }}
            className="text-[11px] tracking-[1.8px] font-bold"
          >
            {claude ? 'ANTHROPIC' : 'MICROSOFT AZURE'}
          </Text>
          <Text style={{ color: ink }} className="text-[11px] font-semibold">
            {locale.toUpperCase()}
          </Text>
        </View>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="items-center justify-center"
          style={{ height: compact ? 64 : 112 }}
        >
          {claude ? (
            <View
              className="w-[180px] h-[112px] items-center justify-center"
              style={{ transform: [{ scale: compact ? 0.55 : 0.9 }] }}
            >
              {Array.from({ length: 12 }, (_, index) => (
                <View
                  key={index}
                  style={{
                    position: 'absolute',
                    width: 7,
                    height: 110,
                    backgroundColor: '#B76F4F',
                    borderRadius: 2,
                    transform: [{ rotate: `${index * 15}deg` }],
                  }}
                />
              ))}
              <View className="absolute w-[34px] h-[34px] rounded-full bg-[#F5E6DA]" />
            </View>
          ) : (
            <View
              className="w-[180px] h-[110px] items-center justify-center"
              style={{ transform: [{ scale: compact ? 0.55 : 0.9 }] }}
            >
              <View
                className="absolute w-[124px] h-[64px] rounded-[15px] bg-[#82B9FF]"
                style={{
                  transform: [{ rotate: '-22deg' }, { translateY: 15 }],
                }}
              />
              <View
                className="absolute w-[124px] h-[64px] rounded-[15px] bg-[#BEDCFF]"
                style={{ transform: [{ rotate: '-22deg' }] }}
              />
              <View
                className="w-[120px] h-[58px] rounded-[29px] bg-white"
                style={{ transform: [{ translateY: -13 }] }}
              />
              <View className="absolute w-[58px] h-[58px] rounded-full bg-white top-[0px] left-[57px]" />
            </View>
          )}
        </View>
        <View>
          <Text
            style={{ color: ink }}
            className="text-[29px] leading-[35px] font-bold tracking-[-0.8px]"
          >
            {claude ? 'Claude Certified' : 'AI-200 · Azure'}
          </Text>
          <Text
            style={{ color: ink }}
            className="text-[15px] leading-[22px] mt-[4px]"
          >
            {claude
              ? 'Architect – Professional'
              : locale === 'fr'
                ? 'Développement de solutions IA'
                : 'AI solution development'}
          </Text>
        </View>
        <View
          className="flex-row items-center justify-between border-t"
          style={{
            marginTop: compact ? 10 : 20,
            paddingTop: compact ? 10 : 15,
            borderColor: claude ? '#D8BCAC' : '#6384DF',
          }}
        >
          <Text style={{ color: ink }} className="font-semibold text-[13px]">
            {locale === 'fr' ? 'Explorer le cours' : 'Explore course'}
          </Text>
          <Text style={{ color: ink }} className="text-[22px]">
            ↗
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
