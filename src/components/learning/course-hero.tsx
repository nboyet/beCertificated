import { useLanguage } from '@/i18n/language';
import { View } from 'react-native';
import { SubjectCard } from './subject-card';

export function CourseHero({
  compact,
  open,
  title,
  progress,
}: {
  compact: boolean;
  open: () => void;
  title?: string;
  progress?: { done: number; total: number };
}) {
  const { t, locale } = useLanguage();
  const claude = !!title;
  return (
    <SubjectCard
      compact={compact}
      open={open}
      label={
        title
          ? locale === 'fr'
            ? `Voir les leçons du cours ${title}`
            : `View lessons for ${title}`
          : t.viewCourse
      }
      tint={claude ? '#F5E6DA' : '#2454D1'}
      title={claude ? 'Claude Certified' : 'AI-200 · Azure'}
      subtitle={
        claude
          ? 'Architect – Professional'
          : locale === 'fr'
            ? 'Développement de solutions IA'
            : 'AI solution development'
      }
      action={locale === 'fr' ? 'Explorer le cours' : 'Explore course'}
      progress={progress}
      art={
        claude ? (
          <View
            className="w-[180px] h-[112px] items-center justify-center"
            style={{ transform: [{ scale: 0.38 }] }}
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
            style={{ transform: [{ scale: 0.36 }] }}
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
        )
      }
    />
  );
}
